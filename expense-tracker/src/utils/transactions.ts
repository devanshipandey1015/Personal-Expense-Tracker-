import type { Transaction } from '../types';

const STORAGE_KEY = 'expense_data';

function safeParse(raw: string | null, fallback: Transaction[]): Transaction[] {
  if (raw === null || raw === '') return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Transaction[]) : fallback;
  } catch {
    return fallback;
  }
}

function safeStringify(value: Transaction[]): string {
  try {
    return JSON.stringify(value);
  } catch {
    return '[]';
  }
}

/**
 * Get all transactions from localStorage. Returns [] if empty or invalid.
 */
export function getTransactions(): Transaction[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return safeParse(data, []);
  } catch {
    return [];
  }
}

/**
 * Save transactions to localStorage. No-op on error.
 */
export function saveTransactions(transactions: Transaction[]): void {
  try {
    const data = safeStringify(transactions);
    localStorage.setItem(STORAGE_KEY, data);
  } catch {
    // avoid crashes; optionally log in development
  }
}

/**
 * Add a transaction (id generated), persist, and return the new transaction.
 */
export function addTransaction(
  transaction: Omit<Transaction, 'id'>
): Transaction {
  const list = getTransactions();
  const newTransaction: Transaction = {
    ...transaction,
    id: crypto.randomUUID(),
  };
  list.unshift(newTransaction);
  saveTransactions(list);
  return newTransaction;
}

/**
 * Add multiple transactions in one go; persists once. Returns new list.
 */
export function addTransactions(
  items: Omit<Transaction, 'id'>[]
): Transaction[] {
  if (items.length === 0) return getTransactions();
  const list = getTransactions();
  const newItems: Transaction[] = items.map((t) => ({
    ...t,
    id: crypto.randomUUID(),
  }));
  const next = [...newItems, ...list];
  saveTransactions(next);
  return next;
}

/**
 * Delete a transaction by id. No-op if id not found.
 */
export function deleteTransaction(id: string): void {
  try {
    const list = getTransactions().filter((t) => t.id !== id);
    saveTransactions(list);
  } catch {
    // avoid crashes
  }
}

/**
 * Update a transaction by id. Returns the updated transaction or null if not found.
 */
export function updateTransaction(
  id: string,
  updates: Partial<Omit<Transaction, 'id'>>
): Transaction | null {
  try {
    const list = getTransactions();
    const index = list.findIndex((t) => t.id === id);
    if (index === -1) return null;
    const updated: Transaction = { ...list[index], ...updates };
    list[index] = updated;
    saveTransactions(list);
    return updated;
  } catch {
    return null;
  }
}
