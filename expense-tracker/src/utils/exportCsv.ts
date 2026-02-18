import type { Transaction } from '../types';

const CSV_HEADERS = ['Date', 'Type', 'Category', 'Note', 'Amount'];

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatDate(iso: string): string {
  return iso.slice(0, 10);
}

/**
 * Export transactions as CSV and trigger download.
 */
export function exportTransactionsToCsv(transactions: Transaction[]): void {
  const rows = [
    CSV_HEADERS.join(','),
    ...transactions.map((t) =>
      [
        formatDate(t.date),
        t.type,
        escapeCsvCell(t.category),
        escapeCsvCell(t.note ?? ''),
        t.amount.toString(),
      ].join(',')
    ),
  ];
  const csv = rows.join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `expense-transactions-${formatDate(new Date().toISOString())}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
