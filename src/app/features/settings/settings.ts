import { Component, HostListener, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Currency, SettingsService, UserSettings, CategoryBudget } from '../../core/services/settings/settings';
import { ExpenseService } from '../../core/services/expense/expense.service';
import { ExpenseCategory } from '../../core/models/expense.model';

@Component({
  selector: 'app-settings',
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class SettingsComponent {
  private fb = inject(FormBuilder);
  private settingsService = inject(SettingsService);
  private expenseService = inject(ExpenseService);
  private router = inject(Router);

  settingsForm: FormGroup;
  currencies: Currency[] = ['INR', 'USD', 'EUR'];
  categories: ExpenseCategory[] = ['Food', 'Travel', 'Bills', 'Shopping', 'Other'];
  categoryBudgets: { [key: string]: number } = {};
  showConversionRate = false;
  conversionRate = 1;
  initialCurrency = '';

  constructor() {
    const existing = this.settingsService.settings();
    this.initialCurrency = existing?.currency || 'USD';

    if (existing?.categoryBudgets) {
      existing.categoryBudgets.forEach(cb => {
        this.categoryBudgets[cb.category] = cb.limit;
      });
    }

    this.settingsForm = this.fb.group({
      name: [existing?.name || '', Validators.required],
      currency: [existing?.currency || 'USD', Validators.required],
      highlightOverspending: [existing?.highlightOverspending || false],
      theme: [existing?.theme || 'light', Validators.required]
    });
  }

  ngOnInit() {
    if (!this.settingsService.settings()) {
      this.settingsService.loadSettings().subscribe((settings) => {
        if (settings) {
          this.settingsForm.patchValue(settings);
          this.initialCurrency = settings.currency;
          if (settings.categoryBudgets) {
            settings.categoryBudgets.forEach(cb => {
              this.categoryBudgets[cb.category] = cb.limit;
            });
          }
        }
      });
    }

    this.settingsForm.get('currency')?.valueChanges.subscribe((newCurrency) => {
      if (this.initialCurrency && this.initialCurrency !== newCurrency) {
        this.showConversionRate = true;
      } else {
        this.showConversionRate = false;
      }
    });
  }

  onSubmit() {
    if (this.settingsForm.valid) {
      const formValue = this.settingsForm.value;
      const oldSettings = this.settingsService.settings();

      const categoryBudgetsArray: CategoryBudget[] = Object.entries(this.categoryBudgets)
        .filter(([_, limit]) => limit > 0)
        .map(([category, limit]) => ({ category, limit }));

      const newSettings: UserSettings = {
        ...formValue,
        categoryBudgets: categoryBudgetsArray,
        userId: '',
        id: oldSettings?.id
      };

      if (oldSettings && oldSettings.currency !== newSettings.currency) {
        this.convertAllExpenses(oldSettings.currency, newSettings.currency);
      }

      this.settingsService.updateSettings(newSettings).subscribe({
        next: () => {
          this.router.navigate(['/expenses']);
        },
        error: () => {
          alert('Failed to save settings');
        }
      });
    } else {
      this.settingsForm.markAllAsTouched();
    }
  }

  private convertAllExpenses(fromCurrency: Currency, toCurrency: Currency) {
    const expenses = this.expenseService.expenses();
    expenses.forEach(expense => {
      const convertedAmount = expense.amount * this.conversionRate;
      this.expenseService.updateExpense({
        ...expense,
        amount: convertedAmount,
        currency: toCurrency
      }).subscribe();
    });
  }

  @HostListener('document:keydown.escape')
  handleEscape() {
    this.onCancel();
  }

  onCancel() {
    this.router.navigate(['/dashboard']);
  }
}
