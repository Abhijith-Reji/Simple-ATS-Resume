import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  input,
  output,
  viewChild,
} from '@angular/core';
import { EditorState, Prec, StateEffect, StateField } from '@codemirror/state';
import {
  Decoration,
  DecorationSet,
  EditorView,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import {
  HighlightStyle,
  StreamLanguage,
  bracketMatching,
  indentOnInput,
  syntaxHighlighting,
} from '@codemirror/language';
import { stex } from '@codemirror/legacy-modes/mode/stex';
import {
  acceptCompletion,
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
} from '@codemirror/autocomplete';
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';
import { tags } from '@lezer/highlight';
import { isEscapedLatexDelimiter, latexCompletionSource } from './latex-autocomplete';

const setJumpHighlight = StateEffect.define<number | null>();

const jumpHighlightField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(decorations, tr) {
    decorations = decorations.map(tr.changes);
    for (const effect of tr.effects) {
      if (effect.is(setJumpHighlight)) {
        if (effect.value === null || effect.value < 1 || effect.value > tr.state.doc.lines) {
          return Decoration.none;
        }
        const line = tr.state.doc.line(effect.value);
        return Decoration.set([
          Decoration.line({ class: 'cm-jump-highlight' }).range(line.from),
        ]);
      }
    }
    return decorations;
  },
  provide: (f) => EditorView.decorations.from(f),
});

const carbonEditorTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#0D0D0D',
      color: '#D4D4D8',
    },
    '.cm-content': {
      caretColor: '#F4F4F5',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#F4F4F5',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
      backgroundColor: '#27272A',
    },
    '.cm-selectionMatch': {
      backgroundColor: '#27272A',
      outline: '1px solid #3F3F46',
    },
    '.cm-activeLine': {
      backgroundColor: '#1A1A1A',
    },
    '.cm-gutters': {
      backgroundColor: '#0D0D0D',
      color: '#52525B',
      borderRight: '1px solid #262626',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#1A1A1A',
      color: '#F4F4F5',
    },
    '.cm-matchingBracket': {
      backgroundColor: '#27272A',
      color: '#F4F4F5',
      outline: '1px solid #52525B',
    },
    '.cm-nonmatchingBracket': {
      backgroundColor: '#450A0A',
      color: '#EF4444',
    },
    '.cm-searchMatch': {
      backgroundColor: 'rgba(245, 158, 11, 0.22)',
      outline: '1px solid rgba(245, 158, 11, 0.45)',
    },
    '.cm-searchMatch.cm-searchMatch-selected': {
      backgroundColor: 'rgba(245, 158, 11, 0.38)',
    },
    '.cm-panels': {
      backgroundColor: '#121212',
      color: '#F4F4F5',
    },
    '.cm-panels.cm-panels-top': {
      borderBottom: '1px solid #262626',
    },
    '.cm-panels.cm-panels-bottom': {
      borderTop: '1px solid #262626',
    },
    '.cm-textfield': {
      backgroundColor: '#0D0D0D',
      border: '1px solid #2E2E2E',
      color: '#F4F4F5',
      borderRadius: '4px',
      outline: 'none',
    },
    '.cm-textfield:focus': {
      borderColor: '#52525B',
    },
    '.cm-button': {
      backgroundImage: 'none',
      backgroundColor: '#1F1F1F',
      border: '1px solid #2E2E2E',
      color: '#E4E4E7',
      borderRadius: '4px',
    },
    '.cm-button:hover': {
      backgroundColor: '#27272A',
    },
    '.cm-tooltip': {
      backgroundColor: '#121212',
      border: '1px solid #262626',
      color: '#F4F4F5',
    },
    '.cm-tooltip.cm-tooltip-autocomplete': {
      backgroundColor: '#121212',
      border: '1px solid #262626',
      borderRadius: '6px',
      boxShadow: '0 12px 32px rgba(0, 0, 0, 0.55)',
      overflow: 'hidden',
    },
    '.cm-tooltip-autocomplete > ul': {
      fontFamily:
        "'JetBrains Mono', 'Fira Code', 'Cascadia Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
      fontSize: '12px',
      maxHeight: '240px',
    },
    '.cm-tooltip-autocomplete > ul > li': {
      padding: '4px 8px',
      color: '#D4D4D8',
    },
    '.cm-tooltip-autocomplete > ul > li[aria-selected]': {
      backgroundColor: '#27272A',
      color: '#F4F4F5',
    },
    '.cm-completionMatchedText': {
      color: '#E5C07B',
      textDecoration: 'none',
      fontWeight: '600',
    },
    '.cm-completionDetail': {
      color: '#A1A1AA',
      fontStyle: 'normal',
      marginLeft: '10px',
    },
    '.cm-completionIcon': {
      opacity: '0.8',
      color: '#A1A1AA',
    },
    '.cm-snippetField': {
      backgroundColor: '#27272A',
      borderRadius: '2px',
      outline: '1px solid #3F3F46',
    },
    '.cm-snippetFieldPosition': {
      borderLeftColor: '#E5C07B',
    },
  },
  { dark: true }
);

const carbonLatexHighlight = HighlightStyle.define([
  { tag: [tags.tagName, tags.keyword, tags.macroName, tags.controlKeyword], color: '#E5C07B' },
  {
    tag: [tags.bracket, tags.brace, tags.squareBracket, tags.paren, tags.punctuation],
    color: '#A1A1AA',
  },
  {
    tag: [tags.atom, tags.number, tags.string, tags.content, tags.special(tags.variableName)],
    color: '#D4D4D8',
  },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#52525B', fontStyle: 'italic' },
  { tag: [tags.invalid], color: '#EF4444' },
]);

@Component({
  selector: 'app-code-editor',
  standalone: true,
  template: `
    <div class="flex h-full w-full flex-col bg-[var(--bg-editor)]">
      <div
        class="flex h-8 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[11px] text-[var(--text-secondary)] select-none"
      >
        <div class="flex items-center gap-2">
          <span class="h-1.5 w-1.5 rounded-full bg-[var(--text-secondary)]" aria-hidden="true"></span>
          <span class="font-mono font-medium text-[var(--text-primary)]">resume.tex</span>
          <span
            class="rounded border border-[var(--border-subtle)] bg-[var(--bg-btn-secondary)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]"
          >
            LaTeX
          </span>
        </div>
        <span class="hidden text-[var(--text-muted)] sm:inline">Line numbers · Copy/Paste enabled</span>
      </div>
      <div #editorHost class="relative min-h-0 flex-1 overflow-hidden"></div>
    </div>
  `,
  styles: [':host { display: block; height: 100%; width: 100%; min-height: 0; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeEditorComponent implements AfterViewInit, OnDestroy {
  readonly initialValue = input.required<string>();

  readonly valueChange = output<string>();
  readonly compileShortcut = output<void>();

  private readonly editorHost = viewChild.required<ElementRef<HTMLDivElement>>('editorHost');
  private view: EditorView | null = null;
  private clearHighlightTimer: ReturnType<typeof setTimeout> | null = null;
  private suppressDocChange = false;

  ngAfterViewInit(): void {
    const startState = EditorState.create({
      doc: this.initialValue(),
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        Prec.high(
          EditorView.inputHandler.of((view, from, to, insert) => {
            if (view.composing || view.state.readOnly || insert.length !== 1) {
              return false;
            }
            const line = view.state.doc.lineAt(from);
            if (!isEscapedLatexDelimiter(line.text, from - line.from, insert)) {
              return false;
            }
            view.dispatch({
              changes: { from, to, insert },
              selection: { anchor: from + insert.length },
              userEvent: 'input.type',
              scrollIntoView: true,
            });
            return true;
          })
        ),
        closeBrackets(),
        EditorState.languageData.of(() => [
          {
            closeBrackets: { brackets: ['(', '[', '{'] },
          },
        ]),
        autocompletion({
          override: [latexCompletionSource],
          activateOnTyping: true,
          icons: true,
        }),
        highlightActiveLine(),
        highlightSelectionMatches(),
        StreamLanguage.define(stex),
        carbonEditorTheme,
        syntaxHighlighting(carbonLatexHighlight),
        jumpHighlightField,
        EditorView.lineWrapping,
        keymap.of([
          {
            key: 'Mod-s',
            preventDefault: true,
            stopPropagation: true,
            run: () => {
              this.compileShortcut.emit();
              return true;
            },
          },
          {
            key: 'Tab',
            run: acceptCompletion,
          },
          ...closeBracketsKeymap,
          ...completionKeymap,
          indentWithTab,
          ...searchKeymap,
          ...defaultKeymap,
          ...historyKeymap,
        ]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !this.suppressDocChange) {
            this.valueChange.emit(update.state.doc.toString());
          }
        }),
        EditorView.contentAttributes.of({
          'aria-label': 'LaTeX resume source editor',
          spellcheck: 'false',
          autocapitalize: 'off',
          autocomplete: 'off',
          autocorrect: 'off',
        }),
      ],
    });

    this.view = new EditorView({
      state: startState,
      parent: this.editorHost().nativeElement,
    });
  }

  getValue(): string {
    return this.view ? this.view.state.doc.toString() : this.initialValue();
  }

  setValue(nextSource: string): void {
    if (!this.view) {
      return;
    }
    const current = this.view.state.doc.toString();
    if (current === nextSource) {
      return;
    }
    this.suppressDocChange = true;
    try {
      this.view.dispatch({
        changes: { from: 0, to: current.length, insert: nextSource },
        selection: { anchor: 0 },
        scrollIntoView: true,
        effects: setJumpHighlight.of(null),
      });
    } finally {
      this.suppressDocChange = false;
    }
  }

  jumpToLine(lineNumber: number): void {
    if (!this.view) {
      return;
    }
    const clampedLine = Math.max(1, Math.min(lineNumber, this.view.state.doc.lines));
    const line = this.view.state.doc.line(clampedLine);

    this.view.dispatch({
      selection: { anchor: line.from },
      effects: [
        EditorView.scrollIntoView(line.from, { y: 'center' }),
        setJumpHighlight.of(clampedLine),
      ],
    });
    this.view.focus();

    if (this.clearHighlightTimer) {
      clearTimeout(this.clearHighlightTimer);
    }
    this.clearHighlightTimer = setTimeout(() => {
      this.view?.dispatch({ effects: setJumpHighlight.of(null) });
    }, 1800);
  }

  ngOnDestroy(): void {
    if (this.clearHighlightTimer) {
      clearTimeout(this.clearHighlightTimer);
    }
    this.view?.destroy();
    this.view = null;
  }
}
