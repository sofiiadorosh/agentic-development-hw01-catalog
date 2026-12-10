import { useQuery } from '@tanstack/react-query';
import { ARTWORKS_LIMIT, getArtworks } from '../api/artworks';

export function useArtworks() {
  return useQuery({
    queryKey: ['artworks', { limit: ARTWORKS_LIMIT }],
    queryFn: getArtworks,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
