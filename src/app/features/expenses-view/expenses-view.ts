import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ExpenseService } from '../../core/services/expense/expense.service';
import { SettingsService } from '../../core/services/settings/settings';
import { Expense, ExpenseCategory, ExpenseType } from '../../core/models/expense.model';
import { ExpenseForm } from '../expense-form/expense-form';
import { CurrencyConvertPipe } from '../../core/pipes/currency-convert-pipe';

@Component({
  selector: 'app-expenses-view',
  imports: [CommonModule, FormsModule, ExpenseForm, CurrencyConvertPipe],
  templateUrl: './expenses-view.html',
  styleUrl: './expenses-view.scss',
})
export class ExpensesView {
  private expenseService = inject(ExpenseService);
  private settingsService = inject(SettingsService);
  private route = inject(ActivatedRoute);

  expenses = this.expenseService.expenses;
  settings = this.settingsService.settings;
  
  searchTerm = signal('');
  filterType = signal<ExpenseType | 'all'>('all');
  filterCategory = signal<ExpenseCategory | 'all'>('all');
  filterYear = signal<number | 'all'>('all');
  dateFrom = signal('');
  dateTo = signal('');

  showForm = signal(false);
  editingExpense = signal<Expense | null>(null);

  categories: ExpenseCategory[] = ['Food', 'Travel', 'Bills', 'Shopping', 'Other'];
  types: ExpenseType[] = ['income', 'expense'];
  availableYears = computed(() => {
    const years = new Set(this.expenses().map(e => new Date(e.date).getFullYear()));
    return Array.from(years).sort((a, b) => b - a);
  });

  constructor() {
    this.route.queryParams.subscribe(params => {
      const filterType = params['filterType'];
      if (filterType === 'income') {
        this.filterType.set('income');
      } else if (filterType === 'expense') {
        this.filterType.set('expense');
      } else if (filterType === 'all') {
        this.filterType.set('all');
      }

      const filterCategory = params['filterCategory'];
      if (filterCategory && this.categories.includes(filterCategory as ExpenseCategory)) {
        this.filterCategory.set(filterCategory as ExpenseCategory);
      }
      
      const year = params['year'];
      if (year) {
        this.filterYear.set(+year);
      }
    });
  }

  filteredExpenses = computed(() => {
    let result = this.expenses();

    const search = this.searchTerm().toLowerCase();
    if (search) {
      result = result.filter(e => e.title.toLowerCase().includes(search));
    }

    const type = this.filterType();
    if (type !== 'all') {
      result = result.filter(e => e.type === type);
    }

    const category = this.filterCategory();
    if (category !== 'all') {
      result = result.filter(e => e.category === category);
    }

    const year = this.filterYear();
    if (year !== 'all') {
      result = result.filter(e => new Date(e.date).getFullYear() === year);
    }

    const from = this.dateFrom();
    if (from) {
      result = result.filter(e => e.date >= from);
    }

    const to = this.dateTo();
    if (to) {
      result = result.filter(e => e.date <= to);
    }

    return result;
  });

  trackByExpense(index: number, expense: Expense): string {
    return expense.id;
  }

  openAddForm() {
    this.editingExpense.set(null);
    this.showForm.set(true);
  }

  openEditForm(expense: Expense) {
    this.editingExpense.set(expense);
    this.showForm.set(true);
  }

  closeForm() {
    this.showForm.set(false);
    this.editingExpense.set(null);
  }

  deleteExpense(expense: Expense) {
    if (confirm(`Are you sure you want to delete "${expense.title}"?`)) {
      this.expenseService.deleteExpense(expense.id).subscribe();
    }
  }

  categorySpending = computed(() => {
    const spending = new Map<ExpenseCategory, number>();
    this.expenses()
      .filter(e => e.type === 'expense')
      .forEach(e => {
        spending.set(e.category, (spending.get(e.category) || 0) + e.amount);
      });
    return spending;
  });

  getCategoryStatus(category: ExpenseCategory) {
    const settings = this.settings();
    if (!settings?.highlightOverspending || !settings.categoryBudgets) return null;
    
    const budget = settings.categoryBudgets.find(b => b.category === category);
    if (!budget || budget.limit === 0) return null;
    
    const spent = this.categorySpending().get(category) || 0;
    if (spent > budget.limit) {
      return { spent, budget: budget.limit, isOver: true };
    }
    return null;
  }
}
