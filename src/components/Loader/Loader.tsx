import styles from './Loader.module.scss';

interface LoaderProps {
  message?: string;
}

export function Loader({ message = 'Loading artworks…' }: LoaderProps) {
  return (
    <div className={styles.loader}>
      <span className={styles.spinner} aria-hidden="true" />
      <span className={styles.message}>{message}</span>
    </div>
  );
}
