import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  input,
  signal,
  viewChild,
} from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import type {
  PDFDocumentLoadingTask,
  PDFDocumentProxy,
  RenderTask,
} from 'pdfjs-dist/types/src/display/api';
import { CompilePhase, CompilerEngineState } from '../../../../core/models/compiler.models';

// Configure self-hosted pdf.js worker (zero external CDN calls)
if (typeof document !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs/pdf.worker.min.mjs',
    document.baseURI
  ).toString();
}

const ZOOM_STEPS = [0.5, 0.75, 0.9, 1.0, 1.15, 1.25, 1.5, 1.75, 2.0];

@Component({
  selector: 'app-pdf-preview',
  standalone: true,
  templateUrl: './pdf-preview.component.html',
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        width: 100%;
        min-height: 0;
      }

      .preview-scroll {
        scrollbar-gutter: stable;
      }

      :host ::ng-deep .pdf-page-shell {
        position: relative;
        background: #ffffff;
        box-shadow:
          0 20px 40px -12px rgba(0, 0, 0, 0.65),
          0 0 0 1px rgba(255, 255, 255, 0.08);
        border-radius: 2px;
        overflow: hidden;
      }

      :host ::ng-deep .pdf-page-shell canvas {
        display: block;
      }

      /* pdf.js v6 textLayer variables & rules so selection overlays align with canvas text */
      :host ::ng-deep .pdf-text-layer {
        position: absolute;
        text-align: initial;
        inset: 0;
        overflow: clip;
        opacity: 1;
        line-height: 1;
        letter-spacing: normal;
        word-spacing: normal;
        text-size-adjust: none;
        forced-color-adjust: none;
        transform-origin: 0 0;
        z-index: 0;
        pointer-events: auto;
        --min-font-size: 1;
        --scale-round-x: 1px;
        --scale-round-y: 1px;
        --text-scale-factor: calc(var(--total-scale-factor) * var(--min-font-size));
        --min-font-size-inv: calc(1 / var(--min-font-size));
      }

      :host ::ng-deep .pdf-text-layer :is(span, br) {
        color: transparent;
        position: absolute;
        white-space: pre;
        cursor: text;
        transform-origin: 0% 0%;
        user-select: text;
        -webkit-user-select: text;
      }

      :host ::ng-deep .pdf-text-layer > :not(.markedContent),
      :host ::ng-deep .pdf-text-layer .markedContent span:not(.markedContent) {
        z-index: 1;
        --font-height: 0;
        font-size: calc(var(--text-scale-factor) * var(--font-height));
        --scale-x: 1;
        --rotate: 0deg;
        transform: rotate(var(--rotate)) scaleX(var(--scale-x)) scale(var(--min-font-size-inv));
      }

      :host ::ng-deep .pdf-text-layer .markedContent {
        display: contents;
      }

      :host ::ng-deep .pdf-text-layer ::selection {
        background: rgba(161, 161, 170, 0.35);
        color: transparent;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PdfPreviewComponent implements OnDestroy {
  readonly pdfBytes = input<Uint8Array | null>(null);
  readonly engineState = input.required<CompilerEngineState>();
  readonly compilePhase = input.required<CompilePhase>();
  readonly loadingMessage = input<string>('');
  readonly loadingProgress = input<number>(0);
  readonly loadingIndeterminate = input<boolean>(false);

  private readonly scrollContainer = viewChild<ElementRef<HTMLDivElement>>('scrollContainer');
  private readonly pagesHost = viewChild<ElementRef<HTMLDivElement>>('pagesHost');

  protected readonly currentPage = signal(1);
  protected readonly totalPages = signal(0);
  protected readonly zoom = signal(1.0);
  protected readonly fitMode = signal<'fit-width' | 'manual'>('fit-width');
  protected readonly renderError = signal<string | null>(null);

  protected readonly zoomPercent = computed(() => Math.round(this.zoom() * 100));
  protected readonly exceedsOnePage = computed(() => this.totalPages() > 1);
  protected readonly isLoadingEngine = computed(
    () => this.engineState() === 'loading' || this.compilePhase() === 'initializing'
  );
  protected readonly isCompiling = computed(() => this.compilePhase() === 'compiling');

  private pdfDoc: PDFDocumentProxy | null = null;
  private activeLoadingTask: PDFDocumentLoadingTask | null = null;
  private activeRenderTasks: RenderTask[] = [];
  private renderGeneration = 0;
  private resizeObserver: ResizeObserver | null = null;
  private lastContainerWidth = 0;

  constructor() {
    effect(() => {
      const bytes = this.pdfBytes();
      void this.loadDocument(bytes);
    });

    effect(() => {
      const containerEl = this.scrollContainer()?.nativeElement;
      if (!containerEl || this.resizeObserver) {
        return;
      }
      this.resizeObserver = new ResizeObserver(() => {
        const width = containerEl.clientWidth;
        if (
          this.fitMode() === 'fit-width' &&
          this.pdfDoc &&
          Math.abs(width - this.lastContainerWidth) > 8
        ) {
          this.lastContainerWidth = width;
          void this.renderAllPages();
        }
      });
      this.resizeObserver.observe(containerEl);
    });
  }

  protected zoomIn(): void {
    this.fitMode.set('manual');
    const current = this.zoom();
    const next = ZOOM_STEPS.find((step) => step > current + 0.01) ?? Math.min(2.5, current + 0.2);
    this.zoom.set(next);
    void this.renderAllPages();
  }

  protected zoomOut(): void {
    this.fitMode.set('manual');
    const current = this.zoom();
    const prev =
      [...ZOOM_STEPS].reverse().find((step) => step < current - 0.01) ??
      Math.max(0.4, current - 0.2);
    this.zoom.set(prev);
    void this.renderAllPages();
  }

  protected resetZoom(): void {
    this.fitMode.set('manual');
    this.zoom.set(1.0);
    void this.renderAllPages();
  }

  protected fitToWidth(): void {
    this.fitMode.set('fit-width');
    void this.renderAllPages();
  }

  protected onScroll(): void {
    const container = this.scrollContainer()?.nativeElement;
    const host = this.pagesHost()?.nativeElement;
    if (!container || !host || this.totalPages() <= 1) {
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const midpointY = containerRect.top + containerRect.height * 0.35;
    const pageEls = host.querySelectorAll<HTMLElement>('.pdf-page-shell');

    let active = 1;
    pageEls.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= midpointY) {
        active = idx + 1;
      }
    });
    this.currentPage.set(active);
  }

  private cancelRenderTasks(): void {
    for (const task of this.activeRenderTasks) {
      try {
        task.cancel();
      } catch {
        // Ignore already-completed tasks
      }
    }
    this.activeRenderTasks = [];
  }

  private async loadDocument(bytes: Uint8Array | null): Promise<void> {
    this.renderGeneration += 1;
    const myGen = this.renderGeneration;
    this.cancelRenderTasks();
    this.renderError.set(null);

    this.pdfDoc = null;
    if (this.activeLoadingTask) {
      const oldTask = this.activeLoadingTask;
      this.activeLoadingTask = null;
      await oldTask.destroy().catch(() => {});
    }

    if (myGen !== this.renderGeneration) {
      return;
    }

    const host = this.pagesHost()?.nativeElement;
    if (host) {
      host.replaceChildren();
    }

    if (!bytes || bytes.byteLength === 0) {
      this.totalPages.set(0);
      this.currentPage.set(0);
      return;
    }

    try {
      // Pass a detached copy so pdf.js worker transfer cannot detach the download signal buffer
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);

      const loadingTask = pdfjsLib.getDocument({ data: copy });
      this.activeLoadingTask = loadingTask;
      const doc = await loadingTask.promise;

      if (myGen !== this.renderGeneration) {
        if (this.activeLoadingTask === loadingTask) {
          this.activeLoadingTask = null;
        }
        await loadingTask.destroy().catch(() => {});
        return;
      }

      this.pdfDoc = doc;
      this.totalPages.set(doc.numPages);
      this.currentPage.set(1);

      await this.renderAllPages(myGen);
    } catch (err) {
      if (myGen !== this.renderGeneration) {
        return;
      }
      this.totalPages.set(0);
      this.currentPage.set(0);
      this.renderError.set(err instanceof Error ? err.message : 'Unable to render PDF preview.');
    }
  }

  private async renderAllPages(expectedGen?: number): Promise<void> {
    const doc = this.pdfDoc;
    const host = this.pagesHost()?.nativeElement;
    const container = this.scrollContainer()?.nativeElement;
    if (!doc || !host || !container) {
      return;
    }

    const myGen = expectedGen ?? ++this.renderGeneration;
    this.cancelRenderTasks();

    try {
      const firstPage = await doc.getPage(1);
      if (myGen !== this.renderGeneration) {
        return;
      }

      const baseViewport = firstPage.getViewport({ scale: 1 });
      let scale = this.zoom();

      if (this.fitMode() === 'fit-width') {
        const availableWidth = Math.max(240, container.clientWidth - 48);
        this.lastContainerWidth = container.clientWidth;
        scale = Math.max(0.4, Math.min(2.0, availableWidth / baseViewport.width));
        this.zoom.set(scale);
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const fragment = document.createDocumentFragment();

      for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
        const page = pageNum === 1 ? firstPage : await doc.getPage(pageNum);
        if (myGen !== this.renderGeneration) {
          return;
        }

        const viewport = page.getViewport({ scale });
        const shell = document.createElement('div');
        shell.className = 'pdf-page-shell';
        shell.style.width = `${Math.floor(viewport.width)}px`;
        shell.style.height = `${Math.floor(viewport.height)}px`;

        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;
        shell.appendChild(canvas);

        const textLayerDiv = document.createElement('div');
        textLayerDiv.className = 'pdf-text-layer';
        textLayerDiv.style.setProperty('--total-scale-factor', String(scale));
        textLayerDiv.style.setProperty('--scale-round-x', '1px');
        textLayerDiv.style.setProperty('--scale-round-y', '1px');
        shell.appendChild(textLayerDiv);

        fragment.appendChild(shell);

        const context = canvas.getContext('2d');
        if (context) {
          const renderTask = page.render({
            canvas,
            canvasContext: context,
            viewport,
            transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
          });
          this.activeRenderTasks.push(renderTask);
          try {
            await renderTask.promise;
          } catch (err) {
            if (err instanceof Error && err.name === 'RenderingCancelledException') {
              return;
            }
            throw err;
          }
        }

        if (myGen !== this.renderGeneration) {
          return;
        }

        try {
          const textContent = await page.getTextContent();
          const textLayer = new pdfjsLib.TextLayer({
            textContentSource: textContent,
            container: textLayerDiv,
            viewport,
          });
          await textLayer.render();
        } catch {
          // Non-fatal: canvas remains fully visible even if text layer fails
        }
      }

      if (myGen === this.renderGeneration) {
        this.renderError.set(null);
        host.replaceChildren(fragment);
      }
    } catch (err) {
      if (myGen !== this.renderGeneration) {
        return;
      }
      this.renderError.set(err instanceof Error ? err.message : 'Unable to render PDF preview.');
    }
  }

  ngOnDestroy(): void {
    this.renderGeneration += 1;
    this.cancelRenderTasks();
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.pdfDoc = null;
    if (this.activeLoadingTask) {
      const task = this.activeLoadingTask;
      this.activeLoadingTask = null;
      void task.destroy().catch(() => {});
    }
  }
}
