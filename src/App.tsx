import { useState } from 'react';
import { DEFAULT_IIIF_URL } from './api/artworks';
import { CardGrid } from './components/CardGrid/CardGrid';
import { EmptyState } from './components/EmptyState/EmptyState';
import { ErrorMessage } from './components/ErrorMessage/ErrorMessage';
import { Header } from './components/Header/Header';
import { Loader } from './components/Loader/Loader';
import { SearchBar } from './components/SearchBar/SearchBar';
import { VariantSwitcher } from './components/VariantSwitcher/VariantSwitcher';
import { useArtworks } from './hooks/useArtworks';
import type { CardVariant } from './types/variant';
import styles from './App.module.scss';

function getAnnouncement(
  status: 'pending' | 'error' | 'success',
  count: number,
  query: string,
): string {
  if (status === 'pending') {
    return query ? 'Searching artworks…' : 'Loading artworks…';
  }
  if (status === 'error') return '';
  if (count === 0) return 'No artworks found.';
  return query ? `${count} artworks found for “${query}”.` : '';
}

function App() {
  const [variant, setVariant] = useState<CardVariant>('classic');
  const [query, setQuery] = useState('');
  const { data, status, isPending, isError, error, refetch } =
    useArtworks(query);

  const announcement = getAnnouncement(status, data?.data.length ?? 0, query);

  return (
    <main>
      <section className={styles.section}>
        <div className="container">
          <Header />
          <SearchBar onSearch={setQuery} />
          <p className="visually-hidden" role="status">
            {announcement}
          </p>
          <VariantSwitcher value={variant} onChange={setVariant} />
          {isPending ? (
            <Loader message={query ? 'Searching artworks…' : undefined} />
          ) : isError ? (
            <ErrorMessage error={error} onRetry={() => void refetch()} />
          ) : data.data.length === 0 ? (
            <EmptyState />
          ) : (
            <CardGrid
              artworks={data.data}
              iiifUrl={data.config?.iiif_url ?? DEFAULT_IIIF_URL}
              variant={variant}
            />
          )}
        </div>
      </section>
    </main>
  );
}

export default App;
