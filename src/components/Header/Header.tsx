import { useTheme } from '../../hooks/useTheme';
import { ThemeSwitcher } from '../ThemeSwitcher/ThemeSwitcher';
import styles from './Header.module.scss';

const TABS = ['Artworks', 'Writings', 'Resources'];

export function Header() {
  const { theme, setTheme } = useTheme();

  return (
    <header className={styles.header}>
      <div className={styles.toolbar}>
        <ThemeSwitcher value={theme} onChange={setTheme} />
      </div>
      <h1 className={styles.title}>The Collection</h1>
      <nav className={styles.navigation} aria-label="Collection sections">
        <ul className={styles.tabs}>
          {TABS.map((tab, i) => (
            <li key={tab} className={styles['tab-item']}>
              {i > 0 && (
                <span className={styles.separator} aria-hidden="true">
                  \
                </span>
              )}
              <button
                type="button"
                className={
                  i === 0 ? `${styles.tab} ${styles.active}` : styles.tab
                }
                aria-current={i === 0 ? 'page' : undefined}
                disabled={i !== 0}
              >
                {tab}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
