import { useMemo } from 'react';
import { useExpense } from '../context/ExpenseContext';
import styles from './TransactionsTable.module.css';

export type SortOption = 'date' | 'amount';
export type SortOrder = 'asc' | 'desc';

interface TransactionsTableProps {
  month: string;
  categoryFilter?: string;
  searchQuery?: string;
  sortBy?: SortOption;
  sortOrder?: SortOrder;
}

function EmptyIcon() {
  return (
    <svg
      className={styles.emptyIcon}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect
        x="8"
        y="6"
        width="32"
        height="36"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
        opacity="0.4"
      />
      <path
        d="M14 14h20M14 22h14M14 30h10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

export function TransactionsTable({
  month,
  categoryFilter = '',
  searchQuery = '',
  sortBy = 'date',
  sortOrder = 'desc',
}: TransactionsTableProps) {
  const { transactions, deleteTransaction } = useExpense();

  const filtered = useMemo(() => {
    const prefix = month.length >= 7 ? month.slice(0, 7) : month;
    let list = transactions.filter((t) => t.date.slice(0, 7) === prefix);
    if (categoryFilter) {
      list = list.filter((t) => t.category === categoryFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter((t) =>
        (t.note ?? '').toLowerCase().includes(q)
      );
    }
    const order = sortOrder === 'asc' ? 1 : -1;
    list = [...list].sort((a, b) => {
      if (sortBy === 'date') {
        return order * (new Date(a.date).getTime() - new Date(b.date).getTime());
      }
      return order * (a.amount - b.amount);
    });
    return list;
  }, [transactions, month, categoryFilter, searchQuery, sortBy, sortOrder]);

  const emptyMessage = transactions.some((t) => t.date.slice(0, 7) === month.slice(0, 7))
    ? 'No transactions match the current filters.'
    : 'No transactions for this month.';

  if (filtered.length === 0) {
    return (
      <section className={styles.section}>
        <h2 className={styles.title}>Transactions</h2>
        <div className={styles.emptyState}>
          <div className={styles.emptyIllustration}>
            <EmptyIcon />
          </div>
          <p className={styles.emptyMessage}>{emptyMessage}</p>
          <p className={styles.emptyHint}>
            Add a transaction above or try changing your filters.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Transactions</h2>
      <div className={`${styles.wrapper} ${styles.tableWrap}`}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Category</th>
              <th className={styles.hideNote}>Note</th>
              <th className={styles.amountHeader}>Amount</th>
              <th className={styles.actionsHeader}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t, index) => (
              <tr key={t.id} className={index % 2 === 1 ? styles.rowStriped : undefined}>
                <td data-label="Date">{new Date(t.date).toLocaleDateString()}</td>
                <td data-label="Type">
                  <span
                    className={
                      t.type === 'income' ? styles.typeIncome : styles.typeExpense
                    }
                  >
                    {t.type}
                  </span>
                </td>
                <td data-label="Category">{t.category}</td>
                <td data-label="Note" className={styles.hideNote}>
                  {t.note ?? '—'}
                </td>
                <td
                  data-label="Amount"
                  className={`${styles.amountCell} ${t.amount >= 0 ? styles.income : styles.expense}`}
                >
                  {t.amount >= 0 ? '+' : ''}
                  {t.amount.toFixed(2)}
                </td>
                <td data-label="" className={styles.actionsCell}>
                  <button
                    type="button"
                    className={styles.delete}
                    onClick={() => deleteTransaction(t.id)}
                    aria-label="Delete transaction"
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
