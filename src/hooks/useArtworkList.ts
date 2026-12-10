import { useQuery } from '@tanstack/react-query';
import { ARTWORKS_LIMIT, getArtworkList } from '../api/artworks';

export function useArtworkList(query: string) {
  return useQuery({
    queryKey: ['artworks', { limit: ARTWORKS_LIMIT, query }],
    queryFn: () => getArtworkList(query),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
