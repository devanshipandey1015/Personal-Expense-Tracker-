import { useTheme } from '../context/ThemeContext';
import styles from './ThemeToggle.module.css';

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();

  const cycle = () => {
    const next: 'light' | 'dark' | 'system' =
      theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    setTheme(next);
  };

  const label =
    theme === 'system'
      ? `Theme: system (${resolvedTheme})`
      : `Theme: ${theme}`;

  return (
    <button
      type="button"
      onClick={cycle}
      className={styles.button}
      title={label}
      aria-label={label}
    >
      {resolvedTheme === 'dark' ? '☀️' : '🌙'}
    </button>
  );
}
