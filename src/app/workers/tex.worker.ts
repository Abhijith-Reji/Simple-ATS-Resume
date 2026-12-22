/// <reference lib="webworker" />

import {
  WorkerRequestMessage,
  WorkerResponseMessage,
} from '../core/models/compiler.models';

interface BusytexModule {
  ENV: Record<string, string>;
  HEAPU8: Uint8Array;
  FS: {
    mkdirTree(path: string): void;
    writeFile(path: string, data: string | Uint8Array): void;
    readFile(path: string, opts: { encoding: 'utf8' }): string;
    readFile(path: string): Uint8Array;
    readdir(path: string): string[];
    unlink(path: string): void;
    rmdir(path: string): void;
    chdir(path: string): void;
    stat(path: string): { mode: number };
    isDir(mode: number): boolean;
    analyzePath(path: string): { exists: boolean };
  };
  callMain(args: string[]): number;
  _flush_streams(): void;
}

type BusytexFactory = (moduleConfig: Record<string, unknown>) => Promise<BusytexModule>;

interface TexmfIndexEntry {
  p: string;
  o: number;
  l: number;
}

interface TexmfIndex {
  files: TexmfIndexEntry[];
}

const WORK_DIR = '/work';
const FORMAT_PATH = '/texlive/texmf-dist/texmf-var/web2c/pdftex/pdflatex.fmt';
const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-

let moduleInstance: BusytexModule | null = null;
let memHeader: Uint8Array | null = null;
let initPromise: Promise<void> | null = null;
let stdoutBuffer = '';
let stderrBuffer = '';

function post(message: WorkerResponseMessage, transfer?: Transferable[]): void {
  if (transfer && transfer.length > 0) {
    self.postMessage(message, transfer);
  } else {
    self.postMessage(message);
  }
}

function isValidPdfBytes(bytes: Uint8Array): boolean {
  if (bytes.byteLength < PDF_MAGIC.length) {
    return false;
  }
  return PDF_MAGIC.every((b, idx) => bytes[idx] === b);
}

interface DownloadProgressState {
  label: string;
  weight: number;
  received: number;
  total: number;
  hasReliableTotal: boolean;
  done: boolean;
}

async function fetchWithProgress(
  url: string,
  state: DownloadProgressState,
  onProgress: () => void
): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url} (${response.status} ${response.statusText})`);
  }

  const contentEncoding = (response.headers.get('content-encoding') ?? '').trim().toLowerCase();
  const isEncoded = contentEncoding !== '' && contentEncoding !== 'identity';
  const contentLength = Number.parseInt(response.headers.get('content-length') ?? '0', 10);
  state.hasReliableTotal = !isEncoded && Number.isFinite(contentLength) && contentLength > 0;
  state.total = state.hasReliableTotal ? contentLength : 0;

  if (!response.body) {
    const buffer = await response.arrayBuffer();
    state.received = buffer.byteLength;
    state.done = true;
    onProgress();
    return new Uint8Array(buffer);
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    if (value) {
      chunks.push(value);
      received += value.byteLength;
      state.received = received;
      onProgress();
    }
  }

  state.done = true;
  if (state.hasReliableTotal) {
    state.received = Math.max(state.received, state.total);
  }
  onProgress();

  const merged = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged;
}

function loadBusytexFactory(jsSource: string): BusytexFactory {
  // Emscripten detects a browser Web Worker via `typeof importScripts == 'function'`.
  // In an ES module Worker, importScripts is undefined, which would otherwise push
  // busytex.js into its standalone shell branch. Providing a scoped stub keeps the
  // vendored busytex.js untouched while selecting the real browser-worker code path.
  const factoryLoader = new Function(
    'importScripts',
    `${jsSource}\nreturn busytex;`
  ) as (stub: () => void) => BusytexFactory;

  const factory = factoryLoader(() => {
    throw new Error('Unexpected importScripts() call inside module worker.');
  });
  if (typeof factory !== 'function') {
    throw new Error('Loaded busytex.js did not expose the expected factory function.');
  }
  return factory;
}

async function initializeEngine(wasmBaseUrl: string): Promise<void> {
  if (moduleInstance) {
    post({ type: 'ready', message: 'LaTeX engine ready.' });
    return;
  }

  const base = wasmBaseUrl.endsWith('/') ? wasmBaseUrl : `${wasmBaseUrl}/`;

  post({
    type: 'progress',
    stage: 'loading-wasm',
    message: 'Downloading LaTeX WebAssembly engine...',
    progress: 5,
  });

  const wasmDownload: DownloadProgressState = {
    label: 'LaTeX engine',
    weight: 55,
    received: 0,
    total: 0,
    hasReliableTotal: false,
    done: false,
  };
  const texmfDownload: DownloadProgressState = {
    label: 'TeX packages',
    weight: 25,
    received: 0,
    total: 0,
    hasReliableTotal: false,
    done: false,
  };
  const downloads = [wasmDownload, texmfDownload];
  let maxReportedProgress = 5;
  let lastReportedKey = '';

  const reportCombinedProgress = (): void => {
    const allDone = downloads.every((d) => d.done);
    const totalReceived = downloads.reduce((sum, d) => sum + d.received, 0);
    const mbDone = (totalReceived / (1024 * 1024)).toFixed(1);

    if (allDone) {
      maxReportedProgress = 85;
      post({
        type: 'progress',
        stage: 'loading-texmf',
        message: 'Downloads complete. Initializing...',
        progress: 85,
        indeterminate: false,
      });
      return;
    }

    const anyUnreliable = downloads.some((d) => !d.done && !d.hasReliableTotal);
    if (anyUnreliable) {
      const halfMbKey = `indet-${Math.floor((totalReceived / (1024 * 1024)) * 2)}`;
      if (halfMbKey === lastReportedKey) {
        return;
      }
      lastReportedKey = halfMbKey;
      post({
        type: 'progress',
        stage: 'loading-wasm',
        message: `Downloading LaTeX engine & TeX packages (${mbDone} MB)`,
        progress: maxReportedProgress,
        indeterminate: true,
      });
      return;
    }

    const weightedFraction = downloads.reduce((sum, d) => {
      if (d.done) {
        return sum + d.weight;
      }
      const frac = d.total > 0 ? Math.min(1, d.received / d.total) : 0;
      return sum + frac * d.weight;
    }, 0);
    const overall = Math.max(maxReportedProgress, Math.round(5 + weightedFraction));
    const totalKnown = downloads.reduce((sum, d) => sum + d.total, 0);
    const detKey = `det-${overall}`;
    if (detKey === lastReportedKey) {
      return;
    }
    lastReportedKey = detKey;
    maxReportedProgress = overall;
    const mbTotal = (totalKnown / (1024 * 1024)).toFixed(1);
    post({
      type: 'progress',
      stage: 'loading-wasm',
      message: `Downloading LaTeX engine & TeX packages (${mbDone} / ${mbTotal} MB)`,
      progress: overall,
      indeterminate: false,
    });
  };

  const [jsText, wasmBytes, texmfIndex, texmfBin] = await Promise.all([
    fetch(`${base}busytex.js`).then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to fetch busytex.js (${res.status})`);
      }
      return res.text();
    }),
    fetchWithProgress(`${base}busytex.wasm`, wasmDownload, reportCombinedProgress),
    fetch(`${base}resume-texmf.json`).then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to fetch resume-texmf.json (${res.status})`);
      }
      return res.json() as Promise<TexmfIndex>;
    }),
    fetchWithProgress(`${base}resume-texmf.bin`, texmfDownload, reportCombinedProgress),
  ]);

  post({
    type: 'progress',
    stage: 'initializing',
    message: 'Compiling WebAssembly module...',
    progress: 88,
  });

  const busytexFactory = loadBusytexFactory(jsText);
  // Copy into a plain ArrayBuffer to satisfy strict TS BufferSource checks
  const wasmCopy = new Uint8Array(wasmBytes.byteLength);
  wasmCopy.set(wasmBytes);
  const wasmModule = await WebAssembly.compile(wasmCopy.buffer);

  const moduleConfig: Record<string, unknown> = {
    thisProgram: '/bin/busytex',
    noInitialRun: true,
    preRun: [
      () => {
        const env = moduleConfig['ENV'] as Record<string, string> | undefined;
        if (env) {
          Object.assign(env, {
            TEXMFDIST: '/texlive/texmf-dist:/texmf-local/texmf-dist',
            TEXMFVAR: '/texlive/texmf-dist/texmf-var',
            TEXMFCNF: '/texlive/texmf-dist/web2c',
            TEXMFLOG: '/tmp/texmf.log',
            FONTCONFIG_PATH: '/etc/fonts',
          });
        }
      },
    ],
    instantiateWasm(
      imports: WebAssembly.Imports,
      successCallback: (instance: WebAssembly.Instance) => void
    ) {
      WebAssembly.instantiate(wasmModule, imports)
        .then((instance) => successCallback(instance))
        .catch((err) => {
          post({
            type: 'error',
            message: `WebAssembly instantiation failed: ${err instanceof Error ? err.message : String(err)}`,
          });
        });
      return {};
    },
    print(text: string) {
      stdoutBuffer += `${text ?? ''}\n`;
    },
    printErr(text: string) {
      const msg = text ?? '';
      if (!msg.includes('keepRuntimeAlive()')) {
        stderrBuffer += `${msg}\n`;
      }
    },
  };

  const instance = await busytexFactory(moduleConfig);

  post({
    type: 'progress',
    stage: 'initializing',
    message: 'Mounting minimal TeX package filesystem...',
    progress: 94,
  });

  const createdDirs = new Set<string>(['/']);
  const ensureDir = (dir: string): void => {
    if (createdDirs.has(dir)) {
      return;
    }
    instance.FS.mkdirTree(dir);
    createdDirs.add(dir);
  };

  for (const entry of texmfIndex.files) {
    const slash = entry.p.lastIndexOf('/');
    if (slash > 0) {
      ensureDir(entry.p.slice(0, slash));
    }
    instance.FS.writeFile(entry.p, texmfBin.subarray(entry.o, entry.o + entry.l));
  }

  // Required stub paths for kpathsea program directory lookup
  ensureDir('/bin');
  instance.FS.writeFile('/bin/busytex', new Uint8Array([0]));
  ensureDir('/etc/fonts');
  ensureDir(WORK_DIR);

  // Snapshot the clean WASM heap header so every subsequent compile resets cleanly
  const headerSize = Math.min(instance.HEAPU8.byteLength, 2 ** 26);
  memHeader = Uint8Array.from(instance.HEAPU8.subarray(0, headerSize));
  moduleInstance = instance;

  post({
    type: 'progress',
    stage: 'ready',
    message: 'LaTeX engine ready.',
    progress: 100,
  });
  post({ type: 'ready', message: 'LaTeX engine ready.' });
}

function cleanDirectory(fs: BusytexModule['FS'], dir: string): void {
  if (!fs.analyzePath(dir).exists) {
    fs.mkdirTree(dir);
    return;
  }
  for (const name of fs.readdir(dir)) {
    if (name === '.' || name === '..') {
      continue;
    }
    const full = `${dir}/${name}`;
    try {
      const stat = fs.stat(full);
      if (fs.isDir(stat.mode)) {
        cleanDirectory(fs, full);
        fs.rmdir(full);
      } else {
        fs.unlink(full);
      }
    } catch {
      // Ignore cleanup failures for missing temp entries
    }
  }
}

function resetWasmHeap(instance: BusytexModule): void {
  if (!memHeader) {
    return;
  }
  instance.HEAPU8.fill(0);
  instance.HEAPU8.set(memHeader);
}

function runPdfLatexPass(instance: BusytexModule, mainFile: string): {
  exitCode: number;
  stdout: string;
  stderr: string;
  log: string;
} {
  stdoutBuffer = '';
  stderrBuffer = '';

  const exitCode = instance.callMain([
    'pdflatex',
    '--no-shell-escape',
    '--interaction=nonstopmode',
    '--halt-on-error',
    '--output-format=pdf',
    '--fmt',
    FORMAT_PATH,
    mainFile,
  ]);
  instance._flush_streams();

  resetWasmHeap(instance);

  const logFile = `${WORK_DIR}/${mainFile.replace(/\.tex$/i, '.log')}`;
  let log = '';
  if (instance.FS.analyzePath(logFile).exists) {
    try {
      log = instance.FS.readFile(logFile, { encoding: 'utf8' });
    } catch {
      log = '';
    }
  }

  return {
    exitCode,
    stdout: stdoutBuffer,
    stderr: stderrBuffer,
    log,
  };
}

function compileDocument(jobId: string, source: string, mainFile = 'resume.tex'): void {
  if (!moduleInstance) {
    post({
      type: 'error',
      jobId,
      message: 'LaTeX engine is not initialized yet.',
    });
    return;
  }

  const startedAt = performance.now();
  const fs = moduleInstance.FS;

  try {
    cleanDirectory(fs, WORK_DIR);
    fs.writeFile(`${WORK_DIR}/${mainFile}`, source);
    fs.chdir(WORK_DIR);

    post({
      type: 'progress',
      stage: 'compiling',
      message: 'Compiling LaTeX document...',
    });

    const pass1 = runPdfLatexPass(moduleInstance, mainFile);
    let activePass = pass1;

    // Run a second pass automatically if hyperref outlines or references request a rerun
    if (pass1.exitCode === 0 && /Rerun to get/i.test(pass1.log || pass1.stdout)) {
      post({
        type: 'progress',
        stage: 'compiling',
        message: 'Running second pass for PDF outlines...',
      });
      activePass = runPdfLatexPass(moduleInstance, mainFile);
    }

    const pdfPath = `${WORK_DIR}/${mainFile.replace(/\.tex$/i, '.pdf')}`;
    const hasPdf = activePass.exitCode === 0 && fs.analyzePath(pdfPath).exists;

    let pdfTransfer: ArrayBuffer | null = null;
    if (hasPdf) {
      const pdfBytes = fs.readFile(pdfPath);
      if (isValidPdfBytes(pdfBytes)) {
        const copy = new Uint8Array(pdfBytes.byteLength);
        copy.set(pdfBytes);
        pdfTransfer = copy.buffer;
      }
    }

    const combinedLog = [
      activePass.log.trim(),
      !activePass.log.trim() && activePass.stdout.trim() ? activePass.stdout.trim() : '',
      activePass.stderr.trim() ? `STDERR:\n${activePass.stderr.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const success = activePass.exitCode === 0 && pdfTransfer !== null;
    const durationMs = performance.now() - startedAt;

    post(
      {
        type: 'result',
        jobId,
        success,
        pdf: pdfTransfer,
        rawLog: combinedLog,
        durationMs,
        errorMessage: success
          ? undefined
          : 'Compilation failed. Inspect the Status panel for details.',
      },
      pdfTransfer ? [pdfTransfer] : []
    );
  } catch (err) {
    resetWasmHeap(moduleInstance);
    const durationMs = performance.now() - startedAt;
    const message = err instanceof Error ? err.message : String(err);
    post({
      type: 'result',
      jobId,
      success: false,
      pdf: null,
      rawLog: `${stdoutBuffer}\n${stderrBuffer}\n${message}`.trim(),
      durationMs,
      errorMessage: `Unexpected compiler error: ${message}`,
    });
  }
}

self.addEventListener('message', (event: MessageEvent<WorkerRequestMessage>) => {
  const data = event.data;
  if (!data) {
    return;
  }

  if (data.type === 'init') {
    if (!initPromise) {
      initPromise = initializeEngine(data.wasmBaseUrl).catch((err) => {
        initPromise = null;
        post({
          type: 'error',
          message: err instanceof Error ? err.message : String(err),
        });
      });
    }
    return;
  }

  if (data.type === 'compile') {
    compileDocument(data.jobId, data.source, data.mainFile ?? 'resume.tex');
  }
});
