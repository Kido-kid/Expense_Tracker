import { inject, Pipe, PipeTransform } from '@angular/core';
import { Currency, CURRENCY_SYMBOLS, SettingsService } from '../services/settings/settings';

@Pipe({
  name: 'currencyConvert',
})
export class CurrencyConvertPipe implements PipeTransform {
  private settingsService = inject(SettingsService);

  transform(amount: number): string {
    const settings = this.settingsService.settings();
    if (!settings) return `$${amount.toFixed(2)}`;

    const symbol = CURRENCY_SYMBOLS[settings.currency];
    return `${symbol}${amount.toFixed(2)}`;
  }
}
