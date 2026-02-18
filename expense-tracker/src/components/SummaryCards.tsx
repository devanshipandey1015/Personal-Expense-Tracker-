import { useExpense } from '../context/ExpenseContext';
import styles from './SummaryCards.module.css';

interface SummaryCardsProps {
  month: string;
}

export function SummaryCards({ month }: SummaryCardsProps) {
  const { getMonthlySummary } = useExpense();
  const { totalIncome, totalExpense, netBalance } = getMonthlySummary(month);

  return (
    <div className={styles.grid}>
      <div className={`${styles.card} ${styles.cardIncome}`}>
        <span className={styles.label}>Total Income</span>
        <span className={`${styles.value} ${styles.income}`}>
          $+{totalIncome.toFixed(2)}
        </span>
      </div>
      <div className={`${styles.card} ${styles.cardExpense}`}>
        <span className={styles.label}>Total Expense</span>
        <span className={`${styles.value} ${styles.expense}`}>
          $−{totalExpense.toFixed(2)}
        </span>
      </div>
      <div className={`${styles.card} ${styles.cardBalance}`}>
        <span className={styles.label}>Net Balance</span>
        <span
          className={`${styles.value} ${netBalance >= 0 ? styles.positive : styles.negative}`}
        >
          ${netBalance >= 0 ? '+' : ''}{netBalance.toFixed(2)}
        </span>
      </div>
    </div>
  );
}
