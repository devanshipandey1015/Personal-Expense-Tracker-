export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  note?: string;
  date: string; // ISO format
}

export interface CategoryTotals {
  income: number;
  expense: number;
}

export interface DailyTotals {
  income: number;
  expense: number;
}

export interface MonthlySummary {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  categoryTotals: Record<string, CategoryTotals>;
  dailyTotals: Record<string, DailyTotals>;
}

export interface ExpenseContextValue {
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  addTransactions: (transactions: Omit<Transaction, 'id'>[]) => void;
  deleteTransaction: (id: string) => void;
  updateTransaction: (id: string, updates: Partial<Omit<Transaction, 'id'>>) => void;
  getMonthlySummary: (month: string) => MonthlySummary;
}
