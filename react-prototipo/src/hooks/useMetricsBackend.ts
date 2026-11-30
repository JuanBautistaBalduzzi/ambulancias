import { useEffect, useRef, useState, useCallback } from 'react';
import { apiGet, type MetricsResponse } from '../api/client';

export interface MetricsFilters {
  zone: string;
  period: string;
  from?: string;
  to?: string;
}

export function useMetricsBackend(filters: MetricsFilters, onRefresh?: () => void) {
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const refreshRef = useRef(onRefresh);
  refreshRef.current = onRefresh;

  const fetchMetrics = useCallback(async () => {
    const params = new URLSearchParams();
    params.set('zone', filters.zone);
    params.set('period', filters.period);
    if (filters.from) params.set('from', filters.from);
    if (filters.to) params.set('to', filters.to);
    try {
      setLoading(true);
      const data = await apiGet<MetricsResponse>(`/metrics?${params.toString()}`);
      setMetrics(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error fetching metrics');
    } finally {
      setLoading(false);
    }
  }, [filters.zone, filters.period, filters.from, filters.to]);

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 60000);
    return () => clearInterval(interval);
  }, [fetchMetrics]);

  const triggerRefresh = useCallback(() => {
    fetchMetrics();
    refreshRef.current?.();
  }, [fetchMetrics]);

  return { metrics, loading, error, refresh: triggerRefresh };
}