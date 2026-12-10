import { useQuery } from '@tanstack/react-query';
import { getArtworkDetails } from '../api/artworks';

export function useArtworkDetails(id: number) {
  return useQuery({
    queryKey: ['artwork', id],
    queryFn: () => getArtworkDetails(id),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
