import { useState } from 'react';
import type { Artwork } from '../../api/artworks';
import type { CardVariant } from '../../types/variant';
import styles from './ArtworkCard.module.scss';

interface ArtworkCardProps {
  artwork: Artwork;
  imageUrl: string | null;
  variant: CardVariant;
}

export function ArtworkCard({ artwork, imageUrl, variant }: ArtworkCardProps) {
  const { title, artist_title, artist_display, date_display } = artwork;
  const artist =
    artist_title ?? artist_display?.split('\n')[0] ?? 'Unknown artist';
  const [imageFailed, setImageFailed] = useState(false);
  const showDateInTitle = variant === 'classic' && date_display;

  const imageBlock = (
    <div className={styles['image-wrapper']}>
      {imageUrl && !imageFailed ? (
        <img
          className={styles.image}
          src={imageUrl}
          alt={title}
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div
          className={styles['image-placeholder']}
          role="img"
          aria-label={`${title} (image unavailable)`}
        >
          No image
        </div>
      )}
    </div>
  );

  return (
    <article className={`${styles.card} ${styles[variant]}`}>
      {variant !== 'classic' && imageBlock}
      <div className={styles.content}>
        <h2 className={styles.title}>
          {title}
          {showDateInTitle && `, ${date_display}`}
        </h2>
        <p className={styles.artist}>{artist}</p>
        {variant === 'editorial' && date_display && (
          <p className={styles.date}>{date_display}</p>
        )}
      </div>
      {variant === 'classic' && imageBlock}
    </article>
  );
}
