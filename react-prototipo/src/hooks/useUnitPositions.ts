import { useState, useEffect, useRef } from 'react';
import { apiGet } from '../api/client';
import type { UnitPositionResponse } from '../api/client';

export function useUnitPositions(pollIntervalMs: number = 3000) {
  const [positions, setPositions] = useState<UnitPositionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const fetchPositions = () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      apiGet<UnitPositionResponse[]>('/dispatch/units/positions')
        .then((list) => { setPositions(list); setError(null); })
        .catch(() => setError('No se pudieron obtener las posiciones de las unidades'))
        .finally(() => setLoading(false));
    };
    fetchPositions();
    const interval = setInterval(fetchPositions, pollIntervalMs);
    return () => { clearInterval(interval); abortRef.current?.abort(); };
  }, [pollIntervalMs]);

  return { positions, loading, error };
}