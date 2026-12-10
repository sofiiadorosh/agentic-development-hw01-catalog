import { useState } from 'react';
import { getImageUrl, type Artwork } from '../../api/artworks';
import { useArtworkDetails } from '../../hooks/useArtworkDetails';
import { getFirstNonEmpty, getArtistDisplay } from '../../helpers/artwork';
import { hasText } from '../../helpers/text';
import { ImagePlaceholder } from '../ImagePlaceholder/ImagePlaceholder';
import { Loader } from '../Loader/Loader';
import styles from './ArtworkDetails.module.scss';

const STATUS_ANNOUNCEMENTS = {
  pending: 'Loading details…',
  error: '',
  success: 'Details loaded.',
};

interface ArtworkDetailsProps {
  artwork: Artwork;
  iiifUrl: string;
  titleId: string;
}

export function ArtworkDetails({
  artwork,
  iiifUrl,
  titleId,
}: ArtworkDetailsProps) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const { data, status, refetch } = useArtworkDetails(artwork.id);

  const details = data?.data;
  const title = getFirstNonEmpty(details?.title, artwork.title);
  const artist = getArtistDisplay(details, artwork);
  const date = getFirstNonEmpty(details?.date_display, artwork.date_display);
  const imageId = getFirstNonEmpty(details?.image_id, artwork.image_id);
  const imageUrl = imageId
    ? getImageUrl(data?.config?.iiif_url ?? iiifUrl, imageId)
    : null;
  const showImage = imageUrl !== null && imageUrl !== failedImageUrl;

  const items = details
    ? [
        { label: 'Artwork type', value: details.artwork_type_title },
        { label: 'Place of origin', value: details.place_of_origin },
        { label: 'Medium', value: details.medium_display },
        { label: 'Dimensions', value: details.dimensions },
        { label: 'Department', value: details.department_title },
        { label: 'Credit line', value: details.credit_line },
        { label: 'Provenance', value: details.provenance_text },
      ].filter((item): item is { label: string; value: string } =>
        hasText(item.value),
      )
    : [];

  return (
    <article className={styles.artwork}>
      <div className={styles['image-wrapper']}>
        {showImage ? (
          <img
            className={styles.image}
            src={imageUrl}
            alt={title ?? ''}
            onError={() => setFailedImageUrl(imageUrl)}
          />
        ) : (
          <ImagePlaceholder />
        )}
      </div>
      <div className={styles.body}>
        {title && (
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
        )}
        <p className={styles.artist}>{artist}</p>
        {date && <p className={styles.date}>{date}</p>}
        <p className="visually-hidden" role="status">
          {STATUS_ANNOUNCEMENTS[status]}
        </p>
        {status === 'pending' && <Loader message="Loading details…" />}
        {status === 'error' && (
          <div className={styles.error} role="alert">
            <p className={styles['error-text']}>Could not load more details.</p>
            <button
              type="button"
              className={styles['retry-button']}
              onClick={() => void refetch()}
            >
              Try again
            </button>
          </div>
        )}
        {items.length > 0 && (
          <dl className={styles.details}>
            {items.map(({ label, value }) => (
              <div key={label} className={styles['detail-item']}>
                <dt className={styles.label}>{label}</dt>
                <dd className={styles.value}>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </article>
  );
}
