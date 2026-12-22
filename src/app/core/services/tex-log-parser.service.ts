import { Injectable } from '@angular/core';
import { LogEntry } from '../models/compiler.models';

@Injectable({ providedIn: 'root' })
export class TexLogParserService {
  parse(rawLog: string): LogEntry[] {
    if (!rawLog || !rawLog.trim()) {
      return [];
    }

    const lines = rawLog.replace(/\r\n/g, '\n').split('\n');
    const entries: LogEntry[] = [];
    const seen = new Set<string>();

    const pushEntry = (entry: Omit<LogEntry, 'id'>): void => {
      const key = `${entry.severity}:${entry.line ?? ''}:${entry.message}`;
      if (seen.has(key)) {
        return;
      }
      seen.add(key);
      entries.push({
        id: `${entries.length + 1}`,
        ...entry,
      });
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        continue;
      }

      // Skip BusyTeX section header noise lines
      if (
        trimmed.startsWith('$ busytex ') ||
        trimmed.startsWith('EXITCODE:') ||
        trimmed === 'TEXMFLOG:' ||
        trimmed === 'MISSFONTLOG:' ||
        trimmed === 'LOG:' ||
        trimmed === 'STDOUT:' ||
        trimmed === 'STDERR:' ||
        trimmed === '==' ||
        trimmed === '======'
      ) {
        continue;
      }

      // Standard TeX error lines beginning with "!"
      if (trimmed.startsWith('!')) {
        const message = trimmed.replace(/^!\s*/, '').trim();
        let lineNumber: number | undefined;
        const detailLines: string[] = [];

        // Look ahead a few lines for context and l.<lineNumber>
        const lookaheadEnd = Math.min(lines.length, i + 10);
        for (let j = i + 1; j < lookaheadEnd; j++) {
          const next = lines[j];
          const nextTrimmed = next.trim();
          if (!nextTrimmed) {
            if (lineNumber !== undefined) {
              break;
            }
            continue;
          }
          if (nextTrimmed.startsWith('!')) {
            break;
          }

          const lineMatch = next.match(/^l\.(\d+)\b(.*)$/);
          if (lineMatch) {
            lineNumber = Number.parseInt(lineMatch[1], 10);
            const snippet = lineMatch[2].trim();
            if (snippet) {
              detailLines.push(`l.${lineNumber} ${snippet}`);
            }
            // Grab one continuation line if present
            if (j + 1 < lines.length && lines[j + 1].trim() && !lines[j + 1].trim().startsWith('!')) {
              detailLines.push(lines[j + 1].trim());
            }
            break;
          }

          // Special case: "on input line <N>."
          const inputLineMatch = next.match(/on input line (\d+)\b/);
          if (inputLineMatch && lineNumber === undefined) {
            lineNumber = Number.parseInt(inputLineMatch[1], 10);
          }

          if (detailLines.length < 3 && !nextTrimmed.startsWith('Type  H <return>')) {
            detailLines.push(nextTrimmed);
          }
        }

        // Ignore duplicate generic fatal summary when we already parsed a specific error,
        // but preserve its line reference if the preceding error lacked one (e.g. missing .sty).
        const isGenericFatal =
          message.includes('Fatal error occurred') ||
          message.includes('Emergency stop');
        if (isGenericFatal && entries.some((e) => e.severity === 'error')) {
          if (lineNumber !== undefined) {
            for (let k = entries.length - 1; k >= 0; k--) {
              if (entries[k].severity === 'error' && entries[k].line === undefined) {
                entries[k].line = lineNumber;
                break;
              }
            }
          }
          continue;
        }

        pushEntry({
          severity: 'error',
          message: message || 'LaTeX compilation error',
          line: lineNumber,
          detail: detailLines.length > 0 ? detailLines.join('\n') : undefined,
        });
        continue;
      }

      // File:line:error format (when enabled)
      const fileLineErr = trimmed.match(/^(.+?\.tex):(\d+):\s*(.+)$/);
      if (fileLineErr) {
        pushEntry({
          severity: 'error',
          line: Number.parseInt(fileLineErr[2], 10),
          message: fileLineErr[3].trim(),
        });
        continue;
      }

      // Overfull / Underfull box warnings
      const boxMatch = trimmed.match(/^(Overfull|Underfull)\s+(\\[hv]box)\s+(.+)$/);
      if (boxMatch) {
        const lineRangeMatch = trimmed.match(/lines?\s+(\d+)(?:--(\d+))?/i);
        const lineNumber = lineRangeMatch
          ? Number.parseInt(lineRangeMatch[1], 10)
          : undefined;
        pushEntry({
          severity: 'warning',
          message: trimmed,
          line: lineNumber,
        });
        continue;
      }

      // LaTeX / Package / Class warnings
      const warningMatch = trimmed.match(
        /^(LaTeX(?:\s+Font)?\s+Warning|Package\s+\S+\s+Warning|Class\s+\S+\s+Warning|pdfTeX\s+warning):\s*(.+)$/i
      );
      if (warningMatch) {
        let message = `${warningMatch[1]}: ${warningMatch[2]}`;
        let lineNumber: number | undefined;
        const inputMatch = message.match(/on input line (\d+)\b/);
        if (inputMatch) {
          lineNumber = Number.parseInt(inputMatch[1], 10);
        }

        // Capture continuation lines prefixed with "(PackageName)" or indented
        let j = i + 1;
        while (j < lines.length && j < i + 4) {
          const cont = lines[j].trim();
          if (cont.startsWith('(') || cont.startsWith('on input line')) {
            message += ` ${cont}`;
            const contMatch = cont.match(/on input line (\d+)\b/);
            if (contMatch && lineNumber === undefined) {
              lineNumber = Number.parseInt(contMatch[1], 10);
            }
            j++;
          } else {
            break;
          }
        }

        pushEntry({
          severity: 'warning',
          message: message.replace(/\s+/g, ' ').trim(),
          line: lineNumber,
        });
        continue;
      }

      // Missing character warnings
      if (trimmed.startsWith('Missing character:')) {
        pushEntry({
          severity: 'warning',
          message: trimmed,
        });
        continue;
      }

      // File not found fallback (outside standard ! lines)
      if (
        trimmed.includes('not found') &&
        (trimmed.includes('.sty') || trimmed.includes('.cls') || trimmed.includes('.tex'))
      ) {
        const lineMatch = trimmed.match(/line (\d+)\b/);
        pushEntry({
          severity: 'error',
          message: trimmed,
          line: lineMatch ? Number.parseInt(lineMatch[1], 10) : undefined,
        });
      }
    }

    // Sort errors first, then warnings, keeping relative order
    return entries.sort((a, b) => {
      if (a.severity === b.severity) {
        return Number(a.id) - Number(b.id);
      }
      return a.severity === 'error' ? -1 : 1;
    });
  }
}
