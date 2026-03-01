import { computed, effect, inject, Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { AuthService } from "../auth-service";
import { Expense } from "../../models/expense.model";
import { catchError, map, switchMap, of, Observable } from "rxjs";

@Injectable({ providedIn: 'root'})
export class ExpenseService {
    private http = inject(HttpClient);
    private authService = inject(AuthService);
    private apiUrl = 'http://localhost:3000/expenses';

    private readonly _expenses = signal<Expense[]>([]);
    readonly expenses = computed(() => this._expenses());

    constructor() {
        effect(() => {
            const email = this.authService.userEmail();
            if (email) {
                this.loadExpenses().subscribe();
            }
        });
    }

    loadExpenses(): Observable<Expense[]> {
        const email = this.authService.userEmail();
        return this.http.get<Expense[]>(`${this.apiUrl}?userId=${email}`).pipe(
            map(expenses => {
                this._expenses.set(expenses);
                return expenses;
            }),
            catchError(() => {
                this._expenses.set([]);
                return of([]);
            })
        );
    }

    addExpense(expense: Expense): Observable<Expense> {
        const email = this.authService.userEmail();
        const expenseWithUser = { ...expense, userId: email || '' };
        this._expenses.update(list => [...list, expenseWithUser]);
        return this.http.post<Expense>(this.apiUrl, expenseWithUser).pipe(
            catchError(err => {
                this._expenses.update(list => list.filter(e => e.id !== expense.id));
                return of(expenseWithUser);
            })
        );
    }

    updateExpense(updated: Expense): Observable<Expense> {
        const previous = this._expenses().find(e => e.id === updated.id);
        this._expenses.update(list => list.map(e => e.id === updated.id ? updated : e));
        return this.http.put<Expense>(`${this.apiUrl}/${updated.id}`, updated).pipe(
            catchError(err => {
                if (previous) {
                    this._expenses.update(list => list.map(e => e.id === updated.id ? previous : e));
                }
                return of(updated);
            })
        );
    }

    deleteExpense(id: string): Observable<void> {
        const previous = this._expenses().find(e => e.id === id);
        this._expenses.update(list => list.filter(e => e.id !== id));
        return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
            catchError(err => {
                if (previous) {
                    this._expenses.update(list => [...list, previous]);
                }
                return of(void 0);
            })
        );
    }

    clearState(): void {
        this._expenses.set([]);
    }
}