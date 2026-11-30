import { useCallback, useState } from 'react';
import { apiPost } from '../api/client';

export interface UseMutationResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  mutate: (path: string, body?: unknown) => Promise<T | null>;
}

/**
 * Hook tradicional para mutaciones (POST). Devuelve `mutate` para llamar desde handlers.
 */
export function useMutation<T = unknown>(): UseMutationResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutate = useCallback(async (path: string, body?: unknown): Promise<T | null> => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiPost<T>(path, body);
      setData(result);
      setLoading(false);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido';
      setError(message);
      setLoading(false);
      return null;
    }
  }, []);

  return { data, loading, error, mutate };
}