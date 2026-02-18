import type { SortOption, SortOrder } from './TransactionsTable';
import styles from './TableFilters.module.css';

interface TableFiltersProps {
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  categories: string[];
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  sortBy: SortOption;
  sortOrder: SortOrder;
  onSortChange: (sortBy: SortOption, sortOrder: SortOrder) => void;
}

export function TableFilters({
  categoryFilter,
  onCategoryFilterChange,
  categories,
  searchQuery,
  onSearchQueryChange,
  sortBy,
  sortOrder,
  onSortChange,
}: TableFiltersProps) {
  const handleSortSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const v = e.target.value;
    if (v === 'date-desc') onSortChange('date', 'desc');
    else if (v === 'date-asc') onSortChange('date', 'asc');
    else if (v === 'amount-desc') onSortChange('amount', 'desc');
    else if (v === 'amount-asc') onSortChange('amount', 'asc');
  };

  const sortValue =
    sortBy === 'date' && sortOrder === 'desc'
      ? 'date-desc'
      : sortBy === 'date' && sortOrder === 'asc'
        ? 'date-asc'
        : sortBy === 'amount' && sortOrder === 'desc'
          ? 'amount-desc'
          : 'amount-asc';

  return (
    <div className={styles.wrapper}>
      <div className={styles.field}>
        <label htmlFor="filter-category" className={styles.label}>
          Category
        </label>
        <select
          id="filter-category"
          value={categoryFilter}
          onChange={(e) => onCategoryFilterChange(e.target.value)}
          className={styles.select}
        >
          <option value="">All</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.field}>
        <label htmlFor="filter-search" className={styles.label}>
          Search note
        </label>
        <input
          id="filter-search"
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
          placeholder="Filter by note..."
          className={styles.input}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="filter-sort" className={styles.label}>
          Sort
        </label>
        <select
          id="filter-sort"
          value={sortValue}
          onChange={handleSortSelect}
          className={styles.select}
        >
          <option value="date-desc">Date (newest first)</option>
          <option value="date-asc">Date (oldest first)</option>
          <option value="amount-desc">Amount (high to low)</option>
          <option value="amount-asc">Amount (low to high)</option>
        </select>
      </div>
    </div>
  );
}
