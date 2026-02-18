import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type {
  Transaction,
  ExpenseContextValue,
  MonthlySummary,
  CategoryTotals,
  DailyTotals,
} from '../types';
import {
  getTransactions,
  addTransaction as addTransactionStorage,
  addTransactions as addTransactionsStorage,
  deleteTransaction as deleteTransactionStorage,
  updateTransaction as updateTransactionStorage,
} from '../utils/transactions';

const ExpenseContext = createContext<ExpenseContextValue | null>(null);

function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7); // YYYY-MM
}

function getDayKey(dateStr: string): string {
  return dateStr.slice(0, 10); // YYYY-MM-DD
}

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    getTransactions()
  );

  const addTransaction = useCallback((transaction: Omit<Transaction, 'id'>) => {
    const newTransaction = addTransactionStorage(transaction);
    setTransactions((prev) => [newTransaction, ...prev]);
  }, []);

  const addTransactions = useCallback((items: Omit<Transaction, 'id'>[]) => {
    if (items.length === 0) return;
    const next = addTransactionsStorage(items);
    setTransactions(next);
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    deleteTransactionStorage(id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const updateTransaction = useCallback(
    (id: string, updates: Partial<Omit<Transaction, 'id'>>) => {
      const updated = updateTransactionStorage(id, updates);
      if (updated) {
        setTransactions((prev) =>
          prev.map((t) => (t.id === id ? updated : t))
        );
      }
    },
    []
  );

  const getMonthlySummary = useCallback(
    (month: string): MonthlySummary => {
      const monthPrefix = month.length === 7 ? month : month.slice(0, 7);
      const inMonth = transactions.filter(
        (t) => getMonthKey(t.date) === monthPrefix
      );

      let totalIncome = 0;
      let totalExpense = 0;
      const categoryTotals: Record<string, CategoryTotals> = {};
      const dailyTotals: Record<string, DailyTotals> = {};

      const addToCategory = (cat: string, amount: number) => {
        if (!categoryTotals[cat]) categoryTotals[cat] = { income: 0, expense: 0 };
        if (amount >= 0) categoryTotals[cat].income += amount;
        else categoryTotals[cat].expense += Math.abs(amount);
      };

      const addToDay = (day: string, amount: number) => {
        if (!dailyTotals[day]) dailyTotals[day] = { income: 0, expense: 0 };
        if (amount >= 0) dailyTotals[day].income += amount;
        else dailyTotals[day].expense += Math.abs(amount);
      };

      for (const t of inMonth) {
        if (t.amount >= 0) {
          totalIncome += t.amount;
        } else {
          totalExpense += Math.abs(t.amount);
        }
        addToCategory(t.category, t.amount);
        addToDay(getDayKey(t.date), t.amount);
      }

      return {
        totalIncome,
        totalExpense,
        netBalance: totalIncome - totalExpense,
        categoryTotals,
        dailyTotals,
      };
    },
    [transactions]
  );

  const value = useMemo<ExpenseContextValue>(
    () => ({
      transactions,
      addTransaction,
      addTransactions,
      deleteTransaction,
      updateTransaction,
      getMonthlySummary,
    }),
    [
      transactions,
      addTransaction,
      addTransactions,
      deleteTransaction,
      updateTransaction,
      getMonthlySummary,
    ]
  );

  return (
    <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>
  );
}

export function useExpense(): ExpenseContextValue {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error('useExpense must be used within ExpenseProvider');
  return ctx;
}
