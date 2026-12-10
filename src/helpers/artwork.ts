import type { Artwork } from '../api/artworks';
import { hasText } from './text';

export const UNKNOWN_ARTIST = 'Unknown artist';

type ArtistSource = Pick<Artwork, 'artist_title' | 'artist_display'>;

export function getFirstNonEmpty(
  ...values: (string | null | undefined)[]
): string | undefined {
  return values.find(hasText);
}

export function getArtistName(...sources: (ArtistSource | undefined)[]) {
  return (
    getFirstNonEmpty(
      ...sources.map((source) => source?.artist_title),
      ...sources.map((source) => source?.artist_display?.split('\n')[0]),
    ) ?? UNKNOWN_ARTIST
  );
}

export function getArtistDisplay(...sources: (ArtistSource | undefined)[]) {
  return (
    getFirstNonEmpty(
      ...sources.map((source) => source?.artist_display),
      ...sources.map((source) => source?.artist_title),
    ) ?? UNKNOWN_ARTIST
  );
}
