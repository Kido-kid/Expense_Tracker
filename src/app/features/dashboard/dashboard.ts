import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ExpenseService } from '../../core/services/expense/expense.service';
import { CurrencyConvertPipe } from '../../core/pipes/currency-convert-pipe';
import { ExpenseCategory } from '../../core/models/expense.model';
import { Analytics } from '../analytics/analytics';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, CurrencyConvertPipe, Analytics],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private expenseService = inject(ExpenseService);
  private router = inject(Router);
  
  expenses = this.expenseService.expenses;
  selectedYear = signal(new Date().getFullYear());
  availableYears = computed(() => {
    const years = new Set(this.expenses().map(e => new Date(e.date).getFullYear()));
    return Array.from(years).sort((a, b) => b - a);
  });

  filteredExpenses = computed(() => {
    return this.expenses().filter(e => new Date(e.date).getFullYear() === this.selectedYear());
  });

  totalIncome = computed(() => {
    return this.filteredExpenses()
      .filter(e => e.type === 'income')
      .reduce((sum, e) => sum + e.amount, 0);
  });

  totalExpenses = computed(() => {
    return this.filteredExpenses()
      .filter(e => e.type === 'expense')
      .reduce((sum, e) => sum + e.amount, 0);
  });

  currentBalance = computed(() => {
    return this.totalIncome() - this.totalExpenses();
  });

  highestExpenseCategory = computed(() => {
    const categoryTotals = new Map<ExpenseCategory, number>();
    
    this.filteredExpenses()
      .filter(e => e.type === 'expense')
      .forEach(e => {
        const current = categoryTotals.get(e.category) || 0;
        categoryTotals.set(e.category, current + e.amount);
      });

    if (categoryTotals.size === 0) return { category: 'None', amount: 0 };

    let highest = { category: 'None' as ExpenseCategory, amount: 0 };
    categoryTotals.forEach((amount, category) => {
      if (amount > highest.amount) {
        highest = { category, amount };
      }
    });

    return highest;
  });

  navigateToExpenses(filter: string) {
    const queryParams: any = { year: this.selectedYear() };
    
    if (filter === 'category') {
      queryParams.filterCategory = this.highestExpenseCategory().category;
    } else {
      queryParams.filterType = filter;
    }
    
    this.router.navigate(['/expenses'], { queryParams });
  }
}
