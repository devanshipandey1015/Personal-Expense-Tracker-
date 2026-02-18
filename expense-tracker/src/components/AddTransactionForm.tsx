import { useState } from 'react';
import { useExpense } from '../context/ExpenseContext';
import type { TransactionType } from '../types';
import styles from './AddTransactionForm.module.css';

const CATEGORIES: Record<TransactionType, string[]> = {
  income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'],
  expense: ['Food', 'Transport', 'Bills', 'Shopping', 'Entertainment', 'Other'],
};

function toDateOnly(iso: string): string {
  return iso.slice(0, 10);
}

export interface FormErrors {
  amount?: string;
  date?: string;
}

function validate(
  amount: string,
  date: string
): FormErrors {
  const errors: FormErrors = {};
  const num = parseFloat(amount);
  if (amount.trim() === '') {
    errors.amount = 'Amount is required';
  } else if (Number.isNaN(num) || num <= 0) {
    errors.amount = 'Amount must be greater than 0';
  }
  if (!date.trim()) {
    errors.date = 'Date is required';
  } else {
    const d = new Date(date + 'T12:00:00');
    if (Number.isNaN(d.getTime())) errors.date = 'Invalid date';
  }
  return errors;
}

interface AddTransactionFormProps {
  defaultMonth?: string;
}

export function AddTransactionForm({ defaultMonth }: AddTransactionFormProps) {
  const { addTransaction } = useExpense();
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES.expense[0]);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(() => {
    const today = toDateOnly(new Date().toISOString());
    if (defaultMonth) {
      const [y, m] = defaultMonth.split('-').map(Number);
      const lastDay = new Date(y, m, 0).getDate();
      const d = new Date().getDate();
      const day = Math.min(d, lastDay);
      return `${defaultMonth}-${String(day).padStart(2, '0')}`;
    }
    return today;
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate(amount, date);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const num = parseFloat(amount);
    addTransaction({
      amount: type === 'expense' ? -Math.abs(num) : Math.abs(num),
      type,
      category,
      note: note.trim() || undefined,
      date: new Date(date + 'T12:00:00').toISOString(),
    });
    setAmount('');
    setNote('');
    setCategory(CATEGORIES[type][0]);
    setErrors({});
  };

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    setCategory(CATEGORIES[newType][0]);
  };

  const handleAmountBlur = () => {
    if (amount.trim() || date.trim()) {
      setErrors(validate(amount, date));
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h2 className={styles.title}>Add Transaction</h2>
      {Object.keys(errors).length > 0 && (
        <div className={styles.errorSummary} role="alert">
          Please fix the errors below.
        </div>
      )}

      <div className={styles.field}>
        <label htmlFor="tx-type" className={styles.label}>Type</label>
        <select
          id="tx-type"
          value={type}
          onChange={(e) => handleTypeChange(e.target.value as TransactionType)}
          className={styles.select}
          aria-invalid={false}
        >
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor="tx-amount" className={styles.label}>
          Amount <span className={styles.required}>*</span>
        </label>
        <input
          id="tx-amount"
          type="number"
          step="0.01"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          onBlur={handleAmountBlur}
          placeholder="0.00"
          className={errors.amount ? styles.inputError : styles.input}
          aria-invalid={!!errors.amount}
          aria-describedby={errors.amount ? 'amount-error' : undefined}
        />
        {errors.amount && (
          <span id="amount-error" className={styles.fieldError}>
            {errors.amount}
          </span>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor="tx-category" className={styles.label}>Category</label>
        <select
          id="tx-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={styles.select}
        >
          {CATEGORIES[type].map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor="tx-date" className={styles.label}>
          Date <span className={styles.required}>*</span>
        </label>
        <input
          id="tx-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          onBlur={() => (amount.trim() || date.trim()) && setErrors(validate(amount, date))}
          className={errors.date ? styles.inputError : styles.input}
          aria-invalid={!!errors.date}
          aria-describedby={errors.date ? 'date-error' : undefined}
        />
        {errors.date && (
          <span id="date-error" className={styles.fieldError}>
            {errors.date}
          </span>
        )}
      </div>

      <div className={`${styles.field} ${styles.fieldFull}`}>
        <label htmlFor="tx-note" className={styles.label}>Note</label>
        <input
          id="tx-note"
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note"
          className={styles.input}
        />
      </div>

      <button type="submit" className={styles.button}>
        Add Transaction
      </button>
    </form>
  );
}
