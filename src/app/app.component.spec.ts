import { describe, expect, it, beforeEach } from 'vitest';
import { TexLogParserService } from './core/services/tex-log-parser.service';
import { PdfExportService } from './core/services/pdf-export.service';
import { StorageService, STORAGE_KEY } from './core/services/storage.service';
import { DEFAULT_RESUME_TEX } from './core/constants/default-resume';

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
