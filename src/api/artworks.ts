import { artic } from './client';

export interface Artwork {
  id: number;
  title: string;
  artist_title: string | null;
  artist_display: string | null;
  date_display: string | null;
  image_id: string | null;
}

export interface ArtworksResponse {
  data: Artwork[];
  config?: { iiif_url?: string };
}

export const ARTWORKS_LIMIT = 12;

export const DEFAULT_IIIF_URL = 'https://www.artic.edu/iiif/2';

const FIELDS = 'id,title,artist_title,artist_display,date_display,image_id';

export async function getArtworks(query = ''): Promise<ArtworksResponse> {
  const keyword = query.trim();
  const { data } = await artic.get<ArtworksResponse>(
    keyword ? '/artworks/search' : '/artworks',
    {
      params: keyword
        ? {
            query: { multi_match: { query: keyword } },
            limit: ARTWORKS_LIMIT,
            fields: FIELDS,
          }
        : { limit: ARTWORKS_LIMIT, fields: FIELDS },
    },
  );
  return data;
}

export function getImageUrl(iiifUrl: string, imageId: string): string {
  return `${iiifUrl}/${imageId}/full/843,/0/default.jpg`;
}
