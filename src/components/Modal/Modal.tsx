import { useEffect, useRef } from 'react';
import type {
  MouseEvent,
  PointerEvent,
  ReactNode,
  SyntheticEvent,
} from 'react';
import { createPortal } from 'react-dom';
import styles from './Modal.module.scss';

interface ModalProps {
  opener: HTMLElement | null;
  labelledBy?: string;
  label?: string;
  onClose: () => void;
  children: ReactNode;
}

export function Modal({
  opener,
  labelledBy,
  label,
  onClose,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedBackdropRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      dialog.close();
      opener?.focus();
    };
  }, [opener]);

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    onClose();
  };

  const handleNativeClose = () => {
    if (!dialogRef.current?.open) onClose();
  };

  const handlePointerDown = (event: PointerEvent<HTMLDialogElement>) => {
    pressedBackdropRef.current = event.target === event.currentTarget;
  };

  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    const pressedBackdrop = pressedBackdropRef.current;
    pressedBackdropRef.current = false;
    if (pressedBackdrop && event.target === event.currentTarget) onClose();
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={labelledBy}
      aria-label={label}
      onCancel={handleCancel}
      onClose={handleNativeClose}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      <div className={styles.content}>
        <div className={styles['close-bar']}>
          <button
            type="button"
            className={styles['close-button']}
            aria-label="Close"
            onClick={onClose}
          >
            <span className={styles['close-icon']} />
          </button>
        </div>
        {children}
      </div>
    </dialog>,
    document.getElementById('modal-root') ?? document.body,
  );
}
