import { Injectable } from '@angular/core';
import { DEFAULT_RESUME_TEX } from '../constants/default-resume';

export const STORAGE_KEY = 'ats_resume_compiler_v2';

@Injectable({ providedIn: 'root' })
export class StorageService {
  loadSource(): string {
    try {
      const saved = globalThis.localStorage?.getItem(STORAGE_KEY);
      if (typeof saved === 'string' && saved.trim().length > 0) {
        return saved;
      }
    } catch {
      // Gracefully ignore storage errors (e.g. private browsing or restricted access)
    }
    return DEFAULT_RESUME_TEX;
  }

  saveSource(source: string): boolean {
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, source);
      return true;
    } catch {
      // Quota exceeded or storage unavailable
      return false;
    }
  }

  resetSource(): string {
    try {
      globalThis.localStorage?.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors on reset
    }
    return DEFAULT_RESUME_TEX;
  }
}
