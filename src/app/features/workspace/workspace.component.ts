import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { LogEntry } from '../../core/models/compiler.models';
import { LatexCompilerService } from '../../core/services/latex-compiler.service';
import { PdfExportService } from '../../core/services/pdf-export.service';
import { StorageService } from '../../core/services/storage.service';
import { CodeEditorComponent } from './components/code-editor/code-editor.component';
import { PdfPreviewComponent } from './components/pdf-preview/pdf-preview.component';
import { StatusPanelComponent } from './components/status-panel/status-panel.component';
import { TopBarComponent } from './components/top-bar/top-bar.component';

@Component({
  selector: 'app-workspace',
  standalone: true,
  imports: [TopBarComponent, CodeEditorComponent, PdfPreviewComponent, StatusPanelComponent],
  templateUrl: './workspace.component.html',
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        height: 100dvh;
        width: 100%;
        overflow: hidden;
      }

      @media (min-width: 1024px) {
        .left-pane {
          width: var(--left-pane-w, 50%) !important;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceComponent implements OnInit, OnDestroy {
  private readonly compiler = inject(LatexCompilerService);
  private readonly storage = inject(StorageService);
  private readonly pdfExport = inject(PdfExportService);

  private readonly editorRef = viewChild(CodeEditorComponent);

  private saveDebounceTimer: ReturnType<typeof setTimeout> | null = null;
  private lastCompiledSource = '';
  private currentSource = '';

  protected readonly initialSource = signal<string>('');
  protected readonly hasUnsavedChanges = signal<boolean>(false);
  protected readonly statusCollapsed = signal<boolean>(false);
  protected readonly showResetDialog = signal<boolean>(false);
  protected readonly toastMessage = signal<string | null>(null);
  protected readonly mobileTab = signal<'editor' | 'preview'>('editor');

  // Split pane sizing
  protected readonly leftPanePercent = signal<number>(50);
  protected readonly statusHeightPercent = signal<number>(25);

  protected readonly engineState = this.compiler.engineState;
  protected readonly compilePhase = this.compiler.compilePhase;
  protected readonly loadingMessage = this.compiler.loadingMessage;
  protected readonly loadingProgress = this.compiler.loadingProgress;
  protected readonly loadingIndeterminate = this.compiler.loadingIndeterminate;
  protected readonly statusMessage = this.compiler.statusMessage;
  protected readonly rawLog = this.compiler.rawLog;
  protected readonly issues = this.compiler.issues;
  protected readonly pdfBytes = this.compiler.pdfBytes;
  protected readonly durationMs = this.compiler.durationMs;
  protected readonly hasValidPdf = this.compiler.hasValidPdf;
  protected readonly errorCount = this.compiler.errorCount;

  protected readonly canDownload = computed(
    () => this.hasValidPdf() && this.pdfExport.isValidPdf(this.pdfBytes())
  );

  private isResizingVertical = false;
  private isResizingHorizontal = false;
  private splitContainerEl: HTMLElement | null = null;
  private leftPaneEl: HTMLElement | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    const saved = this.storage.loadSource();
    this.initialSource.set(saved);
    this.currentSource = saved;
    this.lastCompiledSource = saved;

    // Trigger initial compilation on app start (manual trigger policy thereafter)
    this.compiler.compile(saved);
  }

  @HostListener('window:keydown', ['$event'])
  onWindowKeyDown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      this.triggerCompile();
    } else if (event.key === 'Escape' && this.showResetDialog()) {
      this.showResetDialog.set(false);
    }
  }

  @HostListener('window:pointermove', ['$event'])
  onPointerMove(event: PointerEvent): void {
    if (this.isResizingVertical && this.splitContainerEl) {
      const rect = this.splitContainerEl.getBoundingClientRect();
      if (rect.width > 0) {
        const pct = ((event.clientX - rect.left) / rect.width) * 100;
        this.leftPanePercent.set(Math.max(28, Math.min(72, pct)));
      }
    } else if (this.isResizingHorizontal && this.leftPaneEl) {
      const rect = this.leftPaneEl.getBoundingClientRect();
      if (rect.height > 0) {
        const pct = ((rect.bottom - event.clientY) / rect.height) * 100;
        this.statusHeightPercent.set(Math.max(12, Math.min(55, pct)));
      }
    }
  }

  @HostListener('window:pointerup')
  onPointerUp(): void {
    this.isResizingVertical = false;
    this.isResizingHorizontal = false;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }

  protected onSourceChange(nextSource: string): void {
    this.currentSource = nextSource;
    this.hasUnsavedChanges.set(nextSource !== this.lastCompiledSource);

    // Debounce localStorage writes (650ms after typing stops)
    if (this.saveDebounceTimer) {
      clearTimeout(this.saveDebounceTimer);
    }
    this.saveDebounceTimer = setTimeout(() => {
      this.storage.saveSource(nextSource);
    }, 650);
  }

  protected triggerCompile(): void {
    const source = this.editorRef()?.getValue() ?? this.currentSource;
    this.currentSource = source;
    this.lastCompiledSource = source;
    this.hasUnsavedChanges.set(false);

    if (this.saveDebounceTimer) {
      clearTimeout(this.saveDebounceTimer);
      this.saveDebounceTimer = null;
    }
    this.storage.saveSource(source);
    this.compiler.compile(source);
  }

  protected onDownloadPdf(): void {
    const bytes = this.pdfBytes();
    if (!bytes) {
      return;
    }
    const ok = this.pdfExport.downloadPdf(bytes, 'resume.pdf');
    if (ok) {
      this.showToast('Downloaded resume.pdf');
    } else {
      this.showToast('PDF validation failed. Please recompile.');
    }
  }

  protected onIssueSelected(issue: LogEntry): void {
    if (issue.line !== undefined) {
      this.mobileTab.set('editor');
      this.editorRef()?.jumpToLine(issue.line);
    }
  }

  protected toggleStatusCollapse(): void {
    this.statusCollapsed.update((collapsed) => !collapsed);
  }

  protected openResetDialog(): void {
    this.showResetDialog.set(true);
  }

  protected cancelReset(): void {
    this.showResetDialog.set(false);
  }

  protected confirmReset(): void {
    this.showResetDialog.set(false);
    if (this.saveDebounceTimer) {
      clearTimeout(this.saveDebounceTimer);
      this.saveDebounceTimer = null;
    }
    const defaultTex = this.storage.resetSource();
    this.currentSource = defaultTex;
    this.lastCompiledSource = defaultTex;
    this.hasUnsavedChanges.set(false);
    this.editorRef()?.setValue(defaultTex);
    this.compiler.compile(defaultTex);
    this.showToast('Restored default resume template');
  }

  protected startVerticalResize(event: PointerEvent, container: HTMLElement): void {
    event.preventDefault();
    this.isResizingVertical = true;
    this.splitContainerEl = container;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }

  protected startHorizontalResize(event: PointerEvent, leftPane: HTMLElement): void {
    event.preventDefault();
    if (this.statusCollapsed()) {
      this.statusCollapsed.set(false);
    }
    this.isResizingHorizontal = true;
    this.leftPaneEl = leftPane;
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';
  }

  private showToast(message: string): void {
    this.toastMessage.set(message);
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastTimer = setTimeout(() => {
      this.toastMessage.set(null);
    }, 2600);
  }

  ngOnDestroy(): void {
    if (this.saveDebounceTimer) {
      clearTimeout(this.saveDebounceTimer);
    }
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.onPointerUp();
  }
}
