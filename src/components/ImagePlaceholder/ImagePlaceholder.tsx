import styles from './ImagePlaceholder.module.scss';

export function ImagePlaceholder() {
  return (
    <div className={styles.placeholder} aria-hidden="true">
      No image
    </div>
  );
}
