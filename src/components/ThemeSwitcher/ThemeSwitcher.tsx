import { THEMES, type Theme } from '../../types/theme';
import styles from './ThemeSwitcher.module.scss';

interface ThemeSwitcherProps {
  value: Theme;
  onChange: (theme: Theme) => void;
}

const LABELS: Record<Theme, string> = {
  light: 'Light theme',
  dark: 'Dark theme',
};

export function ThemeSwitcher({ value, onChange }: ThemeSwitcherProps) {
  return (
    <div className={styles.switcher} role="group" aria-label="Theme">
      {THEMES.map((theme) => (
        <button
          key={theme}
          type="button"
          aria-label={LABELS[theme]}
          aria-pressed={value === theme}
          className={
            value === theme
              ? `${styles.option} ${styles.selected}`
              : styles.option
          }
          onClick={() => onChange(theme)}
        >
          <span className={`${styles.icon} ${styles[theme]}`} />
        </button>
      ))}
    </div>
  );
}
