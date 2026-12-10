import { useState } from 'react';
import type { Artwork } from '../../api/artworks';
import type { CardVariant } from '../../types/variant';
import { getFirstNonEmpty, getArtistName } from '../../helpers/artwork';
import { ImagePlaceholder } from '../ImagePlaceholder/ImagePlaceholder';
import styles from './ArtworkCard.module.scss';

interface ArtworkCardProps {
  artwork: Artwork;
  imageUrl: string | null;
  variant: CardVariant;
  onSelect: (opener: HTMLElement) => void;
}

export function ArtworkCard({
  artwork,
  imageUrl,
  variant,
  onSelect,
}: ArtworkCardProps) {
  const title = getFirstNonEmpty(artwork.title);
  const artist = getArtistName(artwork);
  const date = getFirstNonEmpty(artwork.date_display);
  const [imageFailed, setImageFailed] = useState(false);
  const showDateInTitle = variant === 'classic' && date !== undefined;

  const imageBlock = (
    <div className={styles['image-wrapper']}>
      {imageUrl && !imageFailed ? (
        <img
          className={styles.image}
          src={imageUrl}
          alt=""
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <ImagePlaceholder />
      )}
    </div>
  );

  return (
    <article className={`${styles.card} ${styles[variant]}`}>
      {imageBlock}
      <div className={styles.content}>
        <h2 className={styles.title}>
          <button
            type="button"
            className={styles['open-button']}
            aria-haspopup="dialog"
            onClick={(event) => onSelect(event.currentTarget)}
          >
            {title}
            {showDateInTitle && `, ${date}`}
          </button>
        </h2>
        <p className={styles.artist}>{artist}</p>
        {variant === 'editorial' && date !== undefined && (
          <p className={styles.date}>{date}</p>
        )}
      </div>
    </article>
  );
}
