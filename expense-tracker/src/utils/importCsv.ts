import type { TransactionType } from '../types';

const VALID_TYPES: TransactionType[] = ['income', 'expense'];

export interface ParsedTransaction {
  type: TransactionType;
  amount: number;
  category: string;
  note?: string;
  date: string;
}

export interface ImportResult {
  imported: number;
  skipped: number;
  errors: string[];
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (inQuotes) {
      current += c;
    } else if (c === ',') {
      result.push(current.trim());
      current = '';
    } else {
      current += c;
    }
  }
  result.push(current.trim());
  return result;
}

function parseRow(
  row: string[],
  index: number
): { ok: true; data: ParsedTransaction } | { ok: false; error: string } {
  if (row.length < 5) {
    return { ok: false, error: `Row ${index + 1}: expected at least 5 columns` };
  }
  const [dateStr, typeStr, category, note, amountStr] = row;
  const type = typeStr?.toLowerCase().trim();
  if (!VALID_TYPES.includes(type as TransactionType)) {
    return { ok: false, error: `Row ${index + 1}: type must be "income" or "expense"` };
  }
  const amount = parseFloat(amountStr?.replace(/,/g, '') ?? '');
  if (Number.isNaN(amount) || amount === 0) {
    return { ok: false, error: `Row ${index + 1}: amount must be a non-zero number` };
  }
  const cat = (category ?? '').trim();
  if (!cat) {
    return { ok: false, error: `Row ${index + 1}: category is required` };
  }
  let date: string;
  try {
    const d = new Date(dateStr?.trim() ?? '');
    if (Number.isNaN(d.getTime())) {
      return { ok: false, error: `Row ${index + 1}: invalid date` };
    }
    date = d.toISOString();
  } catch {
    return { ok: false, error: `Row ${index + 1}: invalid date` };
  }
  const value: number = type === 'expense' ? -Math.abs(amount) : Math.abs(amount);
  return {
    ok: true,
    data: {
      type: type as TransactionType,
      amount: value,
      category: cat,
      note: (note ?? '').trim() || undefined,
      date,
    },
  };
}

/**
 * Parse CSV text. First row is header (Date, Type, Category, Note, Amount).
 * Returns list of valid parsed transactions and errors.
 */
export function parseCsvToTransactions(csvText: string): {
  transactions: ParsedTransaction[];
  errors: string[];
} {
  const lines = csvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const transactions: ParsedTransaction[] = [];
  const errors: string[] = [];
  const start = lines[0]?.toLowerCase().startsWith('date') ? 1 : 0;
  for (let i = start; i < lines.length; i++) {
    const row = parseCsvLine(lines[i]);
    const result = parseRow(row, i);
    if (result.ok) transactions.push(result.data);
    else errors.push(result.error);
  }
  return { transactions, errors };
}
