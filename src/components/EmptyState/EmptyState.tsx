import styles from './EmptyState.module.scss';

export function EmptyState() {
  return (
    <div className={styles.empty}>
      <p className={styles.title}>No artworks found</p>
    </div>
  );
}
