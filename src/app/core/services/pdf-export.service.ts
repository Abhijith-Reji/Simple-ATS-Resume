import { Injectable } from '@angular/core';

const PDF_MAGIC_HEADER = [0x25, 0x50, 0x44, 0x46, 0x2d]; // "%PDF-"

@Injectable({ providedIn: 'root' })
export class PdfExportService {
  isValidPdf(bytes: Uint8Array | null | undefined): bytes is Uint8Array {
    if (!bytes || bytes.byteLength < PDF_MAGIC_HEADER.length) {
      return false;
    }
    return PDF_MAGIC_HEADER.every((value, index) => bytes[index] === value);
  }

  downloadPdf(bytes: Uint8Array, filename = 'resume.pdf'): boolean {
    if (!this.isValidPdf(bytes)) {
      return false;
    }

    const safeCopy = new Uint8Array(bytes.byteLength);
    safeCopy.set(bytes);
    const blob = new Blob([safeCopy.buffer], { type: 'application/pdf' });
    const objectUrl = URL.createObjectURL(blob);

    try {
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = filename;
      anchor.rel = 'noopener';
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      return true;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }
}
