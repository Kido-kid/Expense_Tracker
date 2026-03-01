export type ExpenseCategory = 'Food' | "Travel" | 'Bills' | 'Shopping' | 'Other';

export type ExpenseType = 'income' | 'expense';

export interface Expense{
    id:string;
    userId:string;
    title:string;
    amount: number;
    currency?: string;
    category:ExpenseCategory;
    type: ExpenseType;
    date: string;
    createdAt: string;
}

