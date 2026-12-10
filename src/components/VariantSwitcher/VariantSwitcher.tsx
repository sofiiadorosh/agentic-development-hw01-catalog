import { CARD_VARIANTS, type CardVariant } from '../../types/variant';
import styles from './VariantSwitcher.module.scss';

interface VariantSwitcherProps {
  value: CardVariant;
  onChange: (variant: CardVariant) => void;
}

export function VariantSwitcher({ value, onChange }: VariantSwitcherProps) {
  return (
    <div className={styles.switcher} role="group" aria-label="Card layout">
      <span className={styles.label}>Layout</span>
      {CARD_VARIANTS.map((variant) => (
        <button
          key={variant}
          type="button"
          aria-pressed={value === variant}
          className={
            value === variant
              ? `${styles.option} ${styles.selected}`
              : styles.option
          }
          onClick={() => onChange(variant)}
        >
          {variant}
        </button>
      ))}
    </div>
  );
}
