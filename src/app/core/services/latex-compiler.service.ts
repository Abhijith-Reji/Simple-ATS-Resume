import { Injectable, OnDestroy, computed, inject, signal } from '@angular/core';
import {
  CompilePhase,
  CompilerEngineState,
  LogEntry,
  WorkerResponseMessage,
} from '../models/compiler.models';
import { TexLogParserService } from './tex-log-parser.service';

@Injectable({ providedIn: 'root' })
export class LatexCompilerService implements OnDestroy {
  private readonly logParser = inject(TexLogParserService);

  private worker: Worker | null = null;
  private jobCounter = 0;
  private activeJobId: string | null = null;
  private pendingSource: string | null = null;

  readonly engineState = signal<CompilerEngineState>('idle');
  readonly compilePhase = signal<CompilePhase>('idle');
  readonly loadingMessage = signal<string>('');
  readonly loadingProgress = signal<number>(0);
  readonly loadingIndeterminate = signal<boolean>(false);
  readonly statusMessage = signal<string>('');
  readonly rawLog = signal<string>('');
  readonly issues = signal<LogEntry[]>([]);
  readonly pdfBytes = signal<Uint8Array | null>(null);
  readonly durationMs = signal<number | null>(null);

  readonly hasValidPdf = computed(() => {
    const bytes = this.pdfBytes();
    return bytes !== null && bytes.byteLength > 4;
  });

  readonly errorCount = computed(
    () => this.issues().filter((entry) => entry.severity === 'error').length
  );

  readonly warningCount = computed(
    () => this.issues().filter((entry) => entry.severity === 'warning').length
  );

  initialize(): void {
    if (this.worker || this.engineState() === 'loading' || this.engineState() === 'ready') {
      return;
    }

    if (typeof Worker === 'undefined') {
      this.engineState.set('error');
      this.compilePhase.set('error');
      this.statusMessage.set('Web Workers are not supported in this browser.');
      return;
    }

    this.engineState.set('loading');
    this.compilePhase.set('initializing');
    this.loadingProgress.set(0);
    this.loadingMessage.set('Starting LaTeX WebAssembly worker...');
    this.statusMessage.set('Starting LaTeX WebAssembly worker...');

    const worker = new Worker(new URL('../../workers/tex.worker', import.meta.url), {
      type: 'module',
    });

    worker.onmessage = (event: MessageEvent<WorkerResponseMessage>) => {
      this.handleWorkerMessage(event.data);
    };

    worker.onerror = (event: ErrorEvent) => {
      const msg = event.message || 'Web Worker crashed unexpectedly.';
      this.activeJobId = null;
      this.pdfBytes.set(null);
      this.engineState.set('error');
      this.compilePhase.set('error');
      this.loadingIndeterminate.set(false);
      this.statusMessage.set(msg);
      this.issues.set([{ id: 'worker-err', severity: 'error', message: msg }]);
    };

    this.worker = worker;
    const wasmBaseUrl = new URL('wasm/', document.baseURI).toString();
    worker.postMessage({ type: 'init', wasmBaseUrl });
  }

  compile(source: string): void {
    if (!this.worker || this.engineState() === 'idle' || this.engineState() === 'error') {
      if (this.engineState() === 'error') {
        this.destroyWorker();
      }
      this.pendingSource = source;
      this.initialize();
      return;
    }

    if (this.engineState() === 'loading') {
      this.pendingSource = source;
      return;
    }

    this.dispatchCompile(source);
  }

  private dispatchCompile(source: string): void {
    if (!this.worker) {
      return;
    }

    this.jobCounter += 1;
    const jobId = `job-${this.jobCounter}-${Date.now()}`;
    this.activeJobId = jobId;

    this.compilePhase.set('compiling');
    this.statusMessage.set('Compiling LaTeX document...');

    this.worker.postMessage({
      type: 'compile',
      jobId,
      source,
      mainFile: 'resume.tex',
    });
  }

  private handleWorkerMessage(msg: WorkerResponseMessage): void {
    switch (msg.type) {
      case 'progress': {
        if (msg.stage === 'compiling') {
          this.statusMessage.set(msg.message);
        } else {
          this.loadingMessage.set(msg.message);
          this.statusMessage.set(msg.message);
          if (typeof msg.progress === 'number') {
            this.loadingProgress.set(msg.progress);
          }
          this.loadingIndeterminate.set(msg.indeterminate === true);
        }
        break;
      }

      case 'ready': {
        this.engineState.set('ready');
        this.loadingProgress.set(100);
        this.loadingIndeterminate.set(false);
        this.loadingMessage.set('LaTeX engine ready.');

        if (this.pendingSource !== null) {
          const sourceToCompile = this.pendingSource;
          this.pendingSource = null;
          this.dispatchCompile(sourceToCompile);
        } else {
          this.compilePhase.set('idle');
          this.statusMessage.set('Engine ready. Press Compile (Ctrl+S / Cmd+S) to build.');
        }
        break;
      }

      case 'result': {
        // Discard stale results if a newer compile job has been triggered
        if (msg.jobId !== this.activeJobId) {
          return;
        }

        this.durationMs.set(msg.durationMs);
        this.rawLog.set(msg.rawLog);
        const parsedIssues = this.logParser.parse(msg.rawLog);

        if (msg.success && msg.pdf) {
          this.pdfBytes.set(new Uint8Array(msg.pdf));
          this.issues.set(parsedIssues);
          this.compilePhase.set('success');
          this.statusMessage.set('Compiled successfully.');
        } else {
          this.pdfBytes.set(null);
          const fallbackIssues: LogEntry[] =
            parsedIssues.length > 0
              ? parsedIssues
              : [
                  {
                    id: 'compile-err',
                    severity: 'error',
                    message: msg.errorMessage || 'Compilation failed.',
                  },
                ];
          this.issues.set(fallbackIssues);
          this.compilePhase.set('error');
          this.statusMessage.set(msg.errorMessage || 'Compilation failed.');
        }
        break;
      }

      case 'error': {
        if (msg.jobId && msg.jobId !== this.activeJobId) {
          return;
        }
        this.pdfBytes.set(null);
        this.loadingIndeterminate.set(false);
        if (this.engineState() === 'loading') {
          this.engineState.set('error');
        }
        this.compilePhase.set('error');
        this.statusMessage.set(msg.message);
        if (msg.rawLog) {
          this.rawLog.set(msg.rawLog);
        }
        this.issues.set([{ id: 'engine-err', severity: 'error', message: msg.message }]);
        break;
      }
    }
  }

  private destroyWorker(): void {
    this.worker?.terminate();
    this.worker = null;
    this.activeJobId = null;
  }

  ngOnDestroy(): void {
    this.destroyWorker();
  }
}
