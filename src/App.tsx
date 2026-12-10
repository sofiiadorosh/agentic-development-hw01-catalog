import { useId, useState } from 'react';
import { DEFAULT_IIIF_URL, type Artwork } from './api/artworks';
import { ArtworkDetails } from './components/ArtworkDetails/ArtworkDetails';
import { CardGrid } from './components/CardGrid/CardGrid';
import { EmptyState } from './components/EmptyState/EmptyState';
import { ErrorState } from './components/ErrorState/ErrorState';
import { Header } from './components/Header/Header';
import { Loader } from './components/Loader/Loader';
import { Modal } from './components/Modal/Modal';
import { SearchBar } from './components/SearchBar/SearchBar';
import { VariantSwitcher } from './components/VariantSwitcher/VariantSwitcher';
import { useArtworkList } from './hooks/useArtworkList';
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
  const [selected, setSelected] = useState<{
    artwork: Artwork;
    opener: HTMLElement;
  } | null>(null);
  const detailsTitleId = useId();
  const { data, status, isPending, isError, error, refetch } =
    useArtworkList(query);

  const iiifUrl = data?.config?.iiif_url ?? DEFAULT_IIIF_URL;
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
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : data.data.length === 0 ? (
            <EmptyState />
          ) : (
            <CardGrid
              artworks={data.data}
              iiifUrl={iiifUrl}
              variant={variant}
              onSelect={(artwork, opener) => setSelected({ artwork, opener })}
            />
          )}
        </div>
      </section>
      {selected && (
        <Modal
          opener={selected.opener}
          labelledBy={detailsTitleId}
          label="Artwork details"
          onClose={() => setSelected(null)}
        >
          <ArtworkDetails
            artwork={selected.artwork}
            iiifUrl={iiifUrl}
            titleId={detailsTitleId}
          />
        </Modal>
      )}
    </main>
  );
}

export default App;
