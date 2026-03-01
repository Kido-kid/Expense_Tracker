import { Component, HostListener, inject, input, output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Expense, ExpenseCategory, ExpenseType } from '../../core/models/expense.model';
import { ExpenseService } from '../../core/services/expense/expense.service';

@Component({
  selector: 'app-expense-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './expense-form.html',
  styleUrl: './expense-form.scss',
})
export class ExpenseForm {
  private fb = inject(FormBuilder);
  private expenseService = inject(ExpenseService);

  expense = input<Expense | null>(null);
  close = output<void>();

  expenseForm: FormGroup;
  categories: ExpenseCategory[] = ['Food', 'Travel', 'Bills', 'Shopping', 'Other'];
  types: ExpenseType[] = ['income', 'expense'];

  constructor() {
    this.expenseForm = this.fb.group({
      title: ['', Validators.required],
      amount: [0, [Validators.required, Validators.min(0.01)]],
      category: ['Food', Validators.required],
      type: ['expense', Validators.required],
      date: [new Date().toISOString().split('T')[0], Validators.required]
    });
  }

  ngOnInit() {
    const exp = this.expense();
    if (exp) {
      this.expenseForm.patchValue(exp);
    }
  }

  onSubmit() {
    if (this.expenseForm.valid) {
      const formValue = this.expenseForm.value;
      const exp = this.expense();

      if (exp) {
        const updated: Expense = { ...exp, ...formValue };
        this.expenseService.updateExpense(updated).subscribe(() => {
          this.close.emit();
        });
      } else {
        const newExpense: Expense = {
          id: Date.now().toString(),
          userId: '',
          ...formValue,
          createdAt: new Date().toISOString()
        };
        this.expenseService.addExpense(newExpense).subscribe(() => {
          this.close.emit();
        });
      }
    }
  }

  @HostListener('document:keydown.escape')
  handleEscape() {
    this.onCancel();
  }

  onCancel() {
    this.close.emit();
  }
}
