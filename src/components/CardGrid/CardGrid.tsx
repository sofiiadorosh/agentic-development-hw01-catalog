import { getImageUrl, type Artwork } from '../../api/artworks';
import type { CardVariant } from '../../types/variant';
import { ArtworkCard } from '../ArtworkCard/ArtworkCard';
import styles from './CardGrid.module.scss';

interface CardGridProps {
  artworks: Artwork[];
  iiifUrl: string;
  variant: CardVariant;
}

export function CardGrid({ artworks, iiifUrl, variant }: CardGridProps) {
  return (
    <ul className={`${styles.grid} ${styles[variant]}`}>
      {artworks.map((artwork) => (
        <li key={artwork.id}>
          <ArtworkCard
            artwork={artwork}
            imageUrl={
              artwork.image_id ? getImageUrl(iiifUrl, artwork.image_id) : null
            }
            variant={variant}
          />
        </li>
      ))}
    </ul>
  );
}
