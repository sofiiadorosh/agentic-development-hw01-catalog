import styles from './ErrorMessage.module.scss';

interface ErrorMessageProps {
  error: Error;
  onRetry: () => void;
}

export function ErrorMessage({ error, onRetry }: ErrorMessageProps) {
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
