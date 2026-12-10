import { useState } from 'react';
import { DEFAULT_IIIF_URL } from './api/artworks';
import { CardGrid } from './components/CardGrid/CardGrid';
import { ErrorMessage } from './components/ErrorMessage/ErrorMessage';
import { Header } from './components/Header/Header';
import { Loader } from './components/Loader/Loader';
import { VariantSwitcher } from './components/VariantSwitcher/VariantSwitcher';
import { useArtworks } from './hooks/useArtworks';
import type { CardVariant } from './types/variant';
import styles from './App.module.scss';

function App() {
  const [variant, setVariant] = useState<CardVariant>('classic');
  const { data, isPending, isError, error, refetch } = useArtworks();

  return (
    <main>
      <section className={styles.section}>
        <div className="container">
          <Header />
          <VariantSwitcher value={variant} onChange={setVariant} />
          {isPending ? (
            <Loader />
          ) : isError ? (
            <ErrorMessage error={error} onRetry={() => void refetch()} />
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
