import styles from './ErrorState.module.scss';

interface ErrorStateProps {
  error: Error;
  onRetry: () => void;
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <div className={styles.error} role="alert">
      <p className={styles.title}>Failed to load artworks.</p>
      <p className={styles.details}>{error.message}</p>
      <button
        type="button"
        className={styles['retry-button']}
        onClick={onRetry}
      >
        Try again
      </button>
    </div>
  );
}
