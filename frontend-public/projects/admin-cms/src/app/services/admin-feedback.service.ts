import { Injectable, signal } from '@angular/core';

export type ToastState = {
  type: 'success' | 'error';
  message: string;
};

@Injectable({ providedIn: 'root' })
export class AdminFeedbackService {
  readonly toast = signal<ToastState | null>(null);

  showSuccess(message: string): void {
    this.toast.set({ type: 'success', message });
    this.autoClear();
  }

  showError(message: string): void {
    this.toast.set({ type: 'error', message });
    this.autoClear();
  }

  clear(): void {
    this.toast.set(null);
  }

  private autoClear(): void {
    const snapshot = this.toast();
    setTimeout(() => {
      if (this.toast() === snapshot) {
        this.clear();
      }
    }, 3500);
  }
}
