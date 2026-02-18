import { useMemo, useState } from 'react';
import { AddTransactionForm } from '../components/AddTransactionForm';
import { ChartsSection } from '../components/ChartsSection';
import { DataActions } from '../components/DataActions';
import { SummaryCards } from '../components/SummaryCards';
import { TableFilters } from '../components/TableFilters';
import { ThemeToggle } from '../components/ThemeToggle';
import {
  TransactionsTable,
  type SortOption,
  type SortOrder,
} from '../components/TransactionsTable';
import { useExpense } from '../context/ExpenseContext';
import styles from './Dashboard.module.css';

function getCurrentMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

export function Dashboard() {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const { transactions } = useExpense();

  const categories = useMemo(() => {
    const prefix = selectedMonth.slice(0, 7);
    const set = new Set<string>();
    transactions
      .filter((t) => t.date.slice(0, 7) === prefix)
      .forEach((t) => set.add(t.category));
    return Array.from(set).sort();
  }, [transactions, selectedMonth]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.headerLeft}>
            <h1 className={styles.logo}>Expense Tracker</h1>
            <div className={styles.monthSelector}>
              <label htmlFor="month" className={styles.monthLabel}>
                Month
              </label>
              <input
                id="month"
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className={styles.monthInput}
              />
            </div>
          </div>
          <div className={styles.headerRight}>
            <DataActions />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <div className={styles.container}>
      <main className={styles.main}>
        <SummaryCards month={selectedMonth} />
        <AddTransactionForm defaultMonth={selectedMonth} />
        <div className={styles.tableSection}>
          <TableFilters
            categoryFilter={categoryFilter}
            onCategoryFilterChange={setCategoryFilter}
            categories={categories}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSortChange={(by, order) => {
              setSortBy(by);
              setSortOrder(order);
            }}
          />
          <div className={styles.tableSectionDivider}>
            <TransactionsTable
              month={selectedMonth}
              categoryFilter={categoryFilter || undefined}
              searchQuery={searchQuery}
              sortBy={sortBy}
              sortOrder={sortOrder}
            />
          </div>
        </div>
        <ChartsSection month={selectedMonth} />
      </main>
      </div>
    </div>
  );
}
