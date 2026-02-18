import { useRef, useState } from 'react';
import { useExpense } from '../context/ExpenseContext';
import { exportTransactionsToCsv } from '../utils/exportCsv';
import { parseCsvToTransactions } from '../utils/importCsv';
import styles from './DataActions.module.css';

export function DataActions() {
  const { transactions, addTransactions } = useExpense();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMessage, setImportMessage] = useState<string | null>(null);

  const handleExport = () => {
    if (transactions.length === 0) return;
    exportTransactionsToCsv(transactions);
  };

  const handleImportClick = () => {
    setImportMessage(null);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const { transactions: parsed, errors } = parseCsvToTransactions(text);
      if (parsed.length > 0) {
        addTransactions(parsed);
        setImportMessage(
          `Imported ${parsed.length} transaction(s).${errors.length > 0 ? ` ${errors.length} row(s) skipped.` : ''}`
        );
      } else {
        setImportMessage(
          errors.length > 0 ? errors[0] : 'No valid rows in file.'
        );
      }
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  return (
    <div className={styles.wrapper}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={handleFileChange}
        className={styles.hidden}
        aria-hidden
      />
      <button
        type="button"
        onClick={handleExport}
        disabled={transactions.length === 0}
        className={styles.button}
      >
        Export CSV
      </button>
      <button type="button" onClick={handleImportClick} className={styles.button}>
        Import CSV
      </button>
      {importMessage && (
        <span className={styles.message} role="status">
          {importMessage}
        </span>
      )}
    </div>
  );
}
