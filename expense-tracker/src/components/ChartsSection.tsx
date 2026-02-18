import { useMemo } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';
import { useExpense } from '../context/ExpenseContext';
import { useTheme } from '../context/ThemeContext';
import styles from './ChartsSection.module.css';

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const DOUGHNUT_COLORS_LIGHT = [
  '#3b82f6',
  '#8b5cf6',
  '#f59e0b',
  '#10b981',
  '#ef4444',
  '#64748b',
];

const DOUGHNUT_COLORS_DARK = [
  '#60a5fa',
  '#a78bfa',
  '#fbbf24',
  '#34d399',
  '#f87171',
  '#94a3b8',
];

const LINE_LIGHT = { color: 'rgb(59, 130, 246)', bg: 'rgba(59, 130, 246, 0.12)' };
const LINE_DARK = { color: 'rgb(96, 165, 250)', bg: 'rgba(96, 165, 250, 0.15)' };

function getChartOptionsBase(isDark: boolean) {
  const textColor = isDark ? 'rgba(248,250,252,0.85)' : 'rgba(0,0,0,0.7)';
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 400 },
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: { color: textColor },
      },
    },
  };
}

interface ChartsSectionProps {
  month: string;
}

export function ChartsSection({ month }: ChartsSectionProps) {
  const { getMonthlySummary } = useExpense();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const doughnutColors = isDark ? DOUGHNUT_COLORS_DARK : DOUGHNUT_COLORS_LIGHT;
  const lineStyle = isDark ? LINE_DARK : LINE_LIGHT;
  const chartOptionsBase = useMemo(
    () => getChartOptionsBase(isDark),
    [isDark]
  );

  const summary = useMemo(
    () => getMonthlySummary(month),
    [getMonthlySummary, month]
  );

  const expenseByCategory = useMemo(() => {
    const entries = Object.entries(summary.categoryTotals)
      .filter(([, tot]) => tot.expense > 0)
      .map(([cat, tot]) => [cat, tot.expense] as const);
    return Object.fromEntries(entries);
  }, [summary.categoryTotals]);

  const doughnutData = useMemo(
    () => ({
      labels: Object.keys(expenseByCategory),
      datasets: [
        {
          data: Object.values(expenseByCategory),
          backgroundColor: doughnutColors.slice(
            0,
            Object.keys(expenseByCategory).length
          ),
          borderWidth: 0,
        },
      ],
    }),
    [expenseByCategory, month, doughnutColors]
  );

  const lineData = useMemo(() => {
    const days = Object.entries(summary.dailyTotals)
      .map(([day, tot]) => ({
        day,
        net: tot.income - tot.expense,
      }))
      .sort((a, b) => a.day.localeCompare(b.day));
    return {
      labels: days.map((d) => d.day.slice(8)), // DD only for cleaner axis
      fullDates: days.map((d) => d.day),
      values: days.map((d) => d.net),
    };
  }, [summary.dailyTotals, month]);

  const hasExpenseData = Object.keys(expenseByCategory).length > 0;
  const hasLineData = lineData.values.length > 0;

  const lineChartData = useMemo(
    () => ({
      labels: lineData.labels,
      datasets: [
        {
          label: 'Net balance',
          data: lineData.values,
          borderColor: lineStyle.color,
          backgroundColor: lineStyle.bg,
          fill: true,
          tension: 0.3,
          pointRadius: 3,
          pointHoverRadius: 5,
        },
      ],
    }),
    [lineData, month, lineStyle]
  );

  const lineOptions = useMemo(
    () => ({
      ...chartOptionsBase,
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            maxRotation: 0,
            autoSkip: true,
            maxTicksLimit: 12,
            color: isDark ? 'rgba(248,250,252,0.6)' : 'rgba(0,0,0,0.5)',
          },
        },
        y: {
          beginAtZero: true,
          grid: { color: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' },
          ticks: { color: isDark ? 'rgba(248,250,252,0.6)' : 'rgba(0,0,0,0.5)' },
        },
      },
      plugins: {
        ...chartOptionsBase.plugins,
        tooltip: {
          callbacks: {
            label: (ctx: { dataIndex: number; raw: unknown }) => {
              const date = lineData.fullDates[ctx.dataIndex];
              const net = Number(ctx.raw);
              return `${date}: ${net >= 0 ? '+' : ''}${net.toFixed(2)}`;
            },
          },
        },
      },
    }),
    [lineData.fullDates, month, isDark]
  );

  const hasAnyData = hasExpenseData || hasLineData;

  if (!hasAnyData) {
    return (
      <section className={styles.section}>
        <h2 className={styles.title}>Charts</h2>
        <p className={styles.empty}>No data for this month.</p>
      </section>
    );
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Charts</h2>
      <div className={styles.grid}>
        <div className={styles.chartBox}>
          <h3 className={styles.subtitle}>Expense by category</h3>
          {hasExpenseData ? (
            <div className={styles.chartWrap}>
              <Doughnut data={doughnutData} options={chartOptionsBase} />
            </div>
          ) : (
            <p className={styles.noData}>No expenses this month.</p>
          )}
        </div>
        <div className={styles.chartBox}>
          <h3 className={styles.subtitle}>Daily net balance trend</h3>
          {hasLineData ? (
            <div className={styles.lineWrap}>
              <Line data={lineChartData} options={lineOptions} />
            </div>
          ) : (
            <p className={styles.noData}>No transactions this month.</p>
          )}
        </div>
      </div>
    </section>
  );
}
