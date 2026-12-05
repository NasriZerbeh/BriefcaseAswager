import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class ClipboardFeedbackService {
  private readonly platformId = inject(PLATFORM_ID);
  private clearTimerId: ReturnType<typeof setTimeout> | null = null;

  readonly copiedKey = signal<string | null>(null);
  readonly toastMessage = signal<string | null>(null);

  async copyText(key: string, value: string, toastLabel: string): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }

    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(value);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      copied = this.fallbackCopy(value);
    }

    if (copied) {
      this.copiedKey.set(key);
      this.toastMessage.set(toastLabel);
      if (this.clearTimerId) {
        clearTimeout(this.clearTimerId);
      }
      this.clearTimerId = setTimeout(() => {
        this.copiedKey.set(null);
        this.toastMessage.set(null);
      }, 2200);
    }

    return copied;
  }

  private fallbackCopy(value: string): boolean {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', 'true');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const result = document.execCommand('copy');
      document.body.removeChild(textarea);
      return result;
    } catch {
      return false;
    }
  }
}
