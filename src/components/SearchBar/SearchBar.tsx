import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import styles from './SearchBar.module.scss';

const DEBOUNCE_MS = 400;

interface SearchBarProps {
  onSearch: (query: string) => void;
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const inputId = useId();
  const [value, setValue] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    timerRef.current = setTimeout(() => onSearch(value.trim()), DEBOUNCE_MS);
    return () => clearTimeout(timerRef.current);
  }, [value, onSearch]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearTimeout(timerRef.current);
    onSearch(value.trim());
  };

  return (
    <form className={styles.search} role="search" onSubmit={handleSubmit}>
      <label htmlFor={inputId} className="visually-hidden">
        Search artworks
      </label>
      <input
        id={inputId}
        type="search"
        className={styles.input}
        placeholder="Search by keyword…"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
    </form>
  );
}
