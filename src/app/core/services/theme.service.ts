import { effect, inject, Injectable, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

const STORAGE_KEY = 'ww-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private document = inject(DOCUMENT);
  isDark = signal(false);

  constructor() {
    effect(() => {
      const root = this.document.documentElement;
      if (this.isDark()) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      localStorage.setItem(STORAGE_KEY, this.isDark() ? 'dark' : 'light');
    });
  }

  init(): void {
    const stored = localStorage.getItem(STORAGE_KEY);
    this.isDark.set(stored === 'dark');
  }

  toggle(): void {
    this.isDark.update((v) => !v);
  }
}
