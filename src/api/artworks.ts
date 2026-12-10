import { artic } from './client';

export interface Artwork {
  id: number;
  title: string;
  artist_title: string | null;
  artist_display: string | null;
  date_display: string | null;
  image_id: string | null;
}

export interface ArtworkDetails extends Artwork {
  artwork_type_title: string | null;
  place_of_origin: string | null;
  medium_display: string | null;
  dimensions: string | null;
  department_title: string | null;
  credit_line: string | null;
  provenance_text: string | null;
}

export interface ArtworkDetailsResponse {
  data: ArtworkDetails;
  config?: { iiif_url?: string };
}

export interface ArtworkListResponse {
  data: Artwork[];
  config?: { iiif_url?: string };
}

export const ARTWORKS_LIMIT = 12;

export const DEFAULT_IIIF_URL = 'https://www.artic.edu/iiif/2';

const CARD_FIELDS = [
  'id',
  'title',
  'artist_title',
  'artist_display',
  'date_display',
  'image_id',
].join(',');

const DETAIL_FIELDS = [
  CARD_FIELDS,
  'artwork_type_title',
  'place_of_origin',
  'medium_display',
  'dimensions',
  'department_title',
  'credit_line',
  'provenance_text',
].join(',');

export async function getArtworkList(query = ''): Promise<ArtworkListResponse> {
  const keyword = query.trim();
  const { data } = await artic.get<ArtworkListResponse>(
    keyword ? '/artworks/search' : '/artworks',
    {
      params: keyword
        ? {
            query: { multi_match: { query: keyword } },
            limit: ARTWORKS_LIMIT,
            fields: CARD_FIELDS,
          }
        : { limit: ARTWORKS_LIMIT, fields: CARD_FIELDS },
    },
  );
  return data;
}

export async function getArtworkDetails(
  id: number,
): Promise<ArtworkDetailsResponse> {
  const { data } = await artic.get<ArtworkDetailsResponse>(`/artworks/${id}`, {
    params: { fields: DETAIL_FIELDS },
  });
  return data;
}

export function getImageUrl(iiifUrl: string, imageId: string): string {
  return `${iiifUrl}/${imageId}/full/843,/0/default.jpg`;
}
