import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseFetchResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * Hook tradicional de fetching: usa useState + useEffect + useRef + useCallback
 * con AbortController para cancelar requests obsoletos.
 *
 * @param url     URL a fetchar (relativa a API_BASE). Pasar `null` para saltar el fetch.
 * @param mapper  Función opcional para mapear la respuesta cruda al tipo T.
 */
export function useFetch<T, R = unknown>(
  url: string | null,
  mapper?: (raw: R) => T,
): UseFetchResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(url !== null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const mapperRef = useRef(mapper);
  mapperRef.current = mapper;

  const refetch = useCallback(() => {
    if (!url) {
      setLoading(false);
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);

    fetch(url, { headers: { Accept: 'application/json' }, signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} en ${url}`);
        const json = await res.json();
        const mapped = mapperRef.current ? mapperRef.current(json as R) : (json as unknown as T);
        setData(mapped);
        setLoading(false);
      })
      .catch((err: Error) => {
        if (err.name === 'AbortError') return;
        setError(err.message ?? 'Error desconocido');
        setLoading(false);
      });
  }, [url]);

  useEffect(() => {
    refetch();
    return () => abortRef.current?.abort();
  }, [refetch]);

  return { data, loading, error, refetch };
}