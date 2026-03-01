import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../auth-service';
import { catchError, map, of, Observable } from 'rxjs';

export type Currency = 'INR' | 'USD' | 'EUR';

export interface CategoryBudget {
  category: string;
  limit: number;
}

export interface UserSettings {
  id?: string;
  userId: string;
  name: string;
  currency: Currency;
  categoryBudgets: CategoryBudget[];
  highlightOverspending: boolean;
  theme: 'light' | 'dark';
}

const CURRENCY_RATES: Record<Currency, number> = {
  USD: 1,
  EUR: 0.92,
  INR: 83.12
};

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: '$',
  EUR: '€',
  INR: '₹'
};

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = 'http://localhost:3000/settings';

  private readonly _settings = signal<UserSettings | null>(null);
  readonly settings = computed(() => this._settings());
  readonly hasSettings = computed(() => !!this._settings());

  constructor() {
    effect(() => {
      const email = this.authService.userEmail();
      if (email) {
        this.loadSettings().subscribe();
      }
    });
  }

  loadSettings() {
    const email = this.authService.userEmail();
    if (!email) return of(null);

    return this.http.get<UserSettings[]>(`${this.apiUrl}?userId=${email}`).pipe(
      map(settings => {
        const userSettings = settings.length > 0 ? settings[0] : null;
        this._settings.set(userSettings);
        return userSettings;
      }),
      catchError(() => {
        this._settings.set(null);
        return of(null);
      })
    );
  }

  updateSettings(settings: UserSettings): Observable<UserSettings | null> {
    const email = this.authService.userEmail();
    if (!email) return of(null);

    const settingsWithUser = { ...settings, userId: email };
    const existing = this._settings();

    if (existing?.id) {
      return this.http.put<UserSettings>(`${this.apiUrl}/${existing.id}`, settingsWithUser).pipe(
        map(updated => {
          this._settings.set(updated);
          return updated;
        })
      );
    } else {
      return this.http.post<UserSettings>(this.apiUrl, settingsWithUser).pipe(
        map(created => {
          this._settings.set(created);
          return created;
        })
      );
    }
  }

  convertAmount(amount: number, fromCurrency: Currency, toCurrency: Currency): number {
    if (fromCurrency === toCurrency) return amount;
    const amountInUSD = amount / CURRENCY_RATES[fromCurrency];
    return amountInUSD * CURRENCY_RATES[toCurrency];
  }

  getCurrencySymbol(currency: Currency): string {
    return CURRENCY_SYMBOLS[currency];
  }

  clearSettings(): void {
    this._settings.set(null);
  }
}
