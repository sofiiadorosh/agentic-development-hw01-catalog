import { useQuery } from '@tanstack/react-query';
import { ARTWORKS_LIMIT, getArtworks } from '../api/artworks';

export function useArtworks(query: string) {
  return useQuery({
    queryKey: ['artworks', { limit: ARTWORKS_LIMIT, query }],
    queryFn: () => getArtworks(query),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
