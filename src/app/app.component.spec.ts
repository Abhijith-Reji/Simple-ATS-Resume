import { describe, expect, it, beforeEach } from 'vitest';
import { TexLogParserService } from './core/services/tex-log-parser.service';
import { PdfExportService } from './core/services/pdf-export.service';
import { StorageService, STORAGE_KEY } from './core/services/storage.service';
import { EditorState } from '@codemirror/state';
import { CompletionContext } from '@codemirror/autocomplete';
import { DEFAULT_RESUME_TEX } from './core/constants/default-resume';
import {
  BUNDLED_PACKAGES,
  isEscapedLatexDelimiter,
  latexCompletionSource,
} from './features/workspace/components/code-editor/latex-autocomplete';

describe('TexLogParserService', () => {
  const parser = new TexLogParserService();

  it('extracts LaTeX errors and l.<line> references', () => {
    const log = [
      'This is pdfTeX, Version 3.141592653',
      '! Undefined control sequence.',
      'l.42 \\invalidCmd',
      '                {foo}',
      'Output written on resume.pdf',
    ].join('\n');

    const entries = parser.parse(log);
    expect(entries.length).toBe(1);
    expect(entries[0].severity).toBe('error');
    expect(entries[0].line).toBe(42);
    expect(entries[0].message).toContain('Undefined control sequence');
  });

  it('extracts Overfull hbox and LaTeX warnings', () => {
    const log = [
      'Overfull \\hbox (12.3pt too wide) in paragraph at lines 88--91',
      "LaTeX Font Warning: Font shape `OT1/cmr/bx/sc' undefined",
      '(Font)              using `OT1/cmr/bx/n\' instead on input line 111.',
    ].join('\n');

    const entries = parser.parse(log);
    expect(entries.length).toBe(2);
    expect(entries[0].severity).toBe('warning');
    expect(entries[0].line).toBe(88);
    expect(entries[1].severity).toBe('warning');
    expect(entries[1].line).toBe(111);
  });

  it('returns empty list for clean output', () => {
    expect(parser.parse('Output written on resume.pdf (1 page, 122158 bytes).')).toEqual([]);
  });

  it('preserves line number from Emergency stop when preceding error has none', () => {
    const log = [
      "! LaTeX Error: File `nonexistentpkg.sty' not found.",
      '',
      'Type X to quit or <RETURN> to proceed,',
      'or enter new name. (Default extension: sty)',
      '',
      'Enter file name: ',
      '! Emergency stop.',
      '<read *> ',
      '         ',
      'l.18 \\setlength',
      '               {\\multicolsep}{-3.0pt}^^M',
    ].join('\n');

    const entries = parser.parse(log);
    expect(entries.length).toBe(1);
    expect(entries[0].severity).toBe('error');
    expect(entries[0].message).toContain('nonexistentpkg.sty');
    expect(entries[0].line).toBe(18);
  });
});

describe('PdfExportService', () => {
  const exporter = new PdfExportService();

  it('accepts bytes starting with %PDF- magic header', () => {
    const valid = new TextEncoder().encode('%PDF-1.5\n%test');
    expect(exporter.isValidPdf(valid)).toBe(true);
  });

  it('rejects null, empty, or non-PDF bytes', () => {
    expect(exporter.isValidPdf(null)).toBe(false);
    expect(exporter.isValidPdf(new Uint8Array([]))).toBe(false);
    expect(exporter.isValidPdf(new TextEncoder().encode('<html>not pdf</html>'))).toBe(false);
  });
});

describe('StorageService', () => {
  const storage = new StorageService();

  beforeEach(() => {
    localStorage.clear();
  });

  it('falls back to DEFAULT_RESUME_TEX when empty', () => {
    expect(storage.loadSource()).toBe(DEFAULT_RESUME_TEX);
  });

  it('persists and resets edited LaTeX source', () => {
    const custom = '\\documentclass{article}\\begin{document}Hello\\end{document}';
    expect(storage.saveSource(custom)).toBe(true);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(custom);
    expect(storage.loadSource()).toBe(custom);

    const reset = storage.resetSource();
    expect(reset).toBe(DEFAULT_RESUME_TEX);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});

describe('latexCompletionSource', () => {
  const query = (doc: string, pos: number, explicit = false) => {
    const state = EditorState.create({ doc, selection: { anchor: pos } });
    return latexCompletionSource(new CompletionContext(state, pos, explicit));
  };

  it('suggests resume macros and LaTeX commands after backslash', () => {
    const res = query('\\res', 4);
    expect(res).not.toBeNull();
    expect(res!.from).toBe(0);
    const labels = res!.options.map((o) => o.label);
    expect(labels).toContain('\\resumeSubheading');
    expect(labels).toContain('\\resumeItem');
    expect(labels).toContain('\\section');
  });

  it('stays quiet during normal prose unless triggered explicitly', () => {
    expect(query('Built scalable APIs', 19, false)).toBeNull();
    const explicit = query('Built scalable APIs ', 20, true);
    expect(explicit).not.toBeNull();
    expect(explicit!.options.some((o) => o.displayLabel === '\\resumeItem')).toBe(true);
  });

  it('ignores comments and line breaks, but allows commands after escaped percent', () => {
    expect(query('% \\sec', 6)).toBeNull();
    expect(query('line one \\\\sec', 14)).toBeNull();
    const afterEscapedPct = query('50\\% \\text', 10);
    expect(afterEscapedPct).not.toBeNull();
    expect(afterEscapedPct!.options.some((o) => o.label === '\\textbf')).toBe(true);
  });

  it('suggests only compilable bundled packages inside \\usepackage{...}', () => {
    const res = query('\\usepackage{en}', 14);
    expect(res).not.toBeNull();
    expect(res!.from).toBe(12);
    expect(res!.options.map((o) => o.label)).toEqual(BUNDLED_PACKAGES.map((p) => p.name));
    expect(res!.options.some((o) => o.label === 'enumitem')).toBe(true);
    expect(res!.options.some((o) => o.label === 'tabularx')).toBe(false);
    expect(res!.options.some((o) => o.label === 'fontenc')).toBe(false);
    expect(res!.options.some((o) => o.label === 'latexsym')).toBe(false);
  });

  it('ignores brace completions preceded by escaped line breaks', () => {
    expect(query('Line 1 \\\\begin{item', 19)).toBeNull();
    expect(query('Line 1 \\\\end{item', 17)).toBeNull();
    expect(query('Line 1 \\\\usepackage{en', 22)).toBeNull();
    expect(query('Line 1 \\\\input{g', 16)).toBeNull();
  });

  it('keeps explicit Ctrl+Space popup matching single letters without a backslash', () => {
    const res = query('text ', 5, true);
    expect(res).not.toBeNull();
    const section = res!.options.find((o) => o.displayLabel === '\\section');
    expect(section).toBeDefined();
    expect(section!.label).toBe('section');
    expect(section!.label.startsWith('s')).toBe(true);
    const re = res!.validFor as RegExp;
    expect(re.test('s')).toBe(true);
    expect(re.test('sec')).toBe(true);
    expect(re.test('\\sec')).toBe(false);
    expect(res!.getMatch?.(section!, [0, 1])).toEqual([1, 2]);
  });

  it('detects escaped LaTeX delimiters so closeBrackets skips auto-closing', () => {
    expect(isEscapedLatexDelimiter('Saved \\', 7, '$')).toBe(true);
    expect(isEscapedLatexDelimiter('a \\', 3, '{')).toBe(true);
    expect(isEscapedLatexDelimiter('a \\', 3, '[')).toBe(true);
    expect(isEscapedLatexDelimiter('a \\', 3, '(')).toBe(true);
    expect(isEscapedLatexDelimiter('a \\\\', 4, '{')).toBe(false);
    expect(isEscapedLatexDelimiter('a ', 2, '{')).toBe(false);
  });

  it('consumes auto-closed brace when completing \\begin{...}', () => {
    const res = query('\\begin{item}', 11);
    expect(res).not.toBeNull();
    expect(res!.from).toBe(7);
    expect(res!.to).toBe(12);
    expect(res!.options.some((o) => o.label === 'itemize')).toBe(true);
  });
});
