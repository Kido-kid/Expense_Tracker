import { Injectable, signal, computed, effect } from '@angular/core';

export type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'expense-tracker-theme';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly _currentTheme = signal<Theme>(this.getPersistedTheme());
  readonly currentTheme = computed(() => this._currentTheme());

  constructor() {
    // Apply theme to DOM and persist whenever it changes
    effect(() => {
      const theme = this._currentTheme();
      document.body.setAttribute('data-theme', theme);
      this.persistTheme(theme);
    });
  }

  setTheme(theme: Theme): void {
    this._currentTheme.set(theme);
  }

  toggleTheme(): void {
    const newTheme = this._currentTheme() === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }

  /**
   * Retrieve the persisted theme from localStorage.
   * Falls back to 'light' if nothing is stored.
   */
  private getPersistedTheme(): Theme {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'dark' || stored === 'light') {
        return stored;
      }
    } catch {
      // localStorage unavailable (SSR, private browsing, etc.)
    }
    return 'light';
  }

  /**
   * Persist the selected theme to localStorage.
   */
  private persistTheme(theme: Theme): void {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // localStorage unavailable
    }
  }
}
