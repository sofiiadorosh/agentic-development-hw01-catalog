import { getImageUrl, type Artwork } from '../../api/artworks';
import { getFirstNonEmpty } from '../../helpers/artwork';
import type { CardVariant } from '../../types/variant';
import { ArtworkCard } from '../ArtworkCard/ArtworkCard';
import styles from './CardGrid.module.scss';

interface CardGridProps {
  artworks: Artwork[];
  iiifUrl: string;
  variant: CardVariant;
  onSelect: (artwork: Artwork, opener: HTMLElement) => void;
}

function getCardImageUrl(iiifUrl: string, artwork: Artwork) {
  const imageId = getFirstNonEmpty(artwork.image_id);
  return imageId ? getImageUrl(iiifUrl, imageId) : null;
}

export function CardGrid({
  artworks,
  iiifUrl,
  variant,
  onSelect,
}: CardGridProps) {
  return (
    <ul className={`${styles.grid} ${styles[variant]}`}>
      {artworks.map((artwork) => (
        <li key={artwork.id}>
          <ArtworkCard
            artwork={artwork}
            imageUrl={getCardImageUrl(iiifUrl, artwork)}
            variant={variant}
            onSelect={(opener) => onSelect(artwork, opener)}
          />
        </li>
      ))}
    </ul>
  );
}
