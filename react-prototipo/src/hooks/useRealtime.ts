import { useEffect, useRef, useState, useCallback } from 'react';

export type ConnectionState = 'connected' | 'disconnected' | 'reconnecting';

export interface RealtimeEvent {
  id: number;
  type: 'POSITION' | 'STATE_TRANSITION' | 'ASSIGN' | 'REASSIGN' | 'METRICS_REFRESH';
  topic: string;
  payload: string;
}

export interface RealtimeCallbacks {
  onPosition?: (payload: { ambulanceId: number; lat: number; lng: number; eta: number | null; stale: boolean }) => void;
  onStateTransition?: (payload: { incidentId: number; from: string; to: string; actor: string | null }) => void;
  onAssign?: (payload: { incidentId: number; ambulanceId: number; actor: string | null }) => void;
  onReassign?: (payload: { incidentId: number; fromAmbulanceId: number | null; toAmbulanceId: number; actor: string | null }) => void;
  onMetricsRefresh?: (payload: { zone: string | null; timestamp: string }) => void;
}

const BACKOFF = [1000, 2000, 5000, 10000, 30000];
const STORAGE_KEY = 'ambulancias:lastEventId';

export function useRealtime(callbacks: RealtimeCallbacks): ConnectionState {
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const callbacksRef = useRef(callbacks);
  callbacksRef.current = callbacks;
  const backoffIndex = useRef(0);
  const eventSourceRef = useRef<EventSource | null>(null);

  const handleEvent = useCallback((event: MessageEvent) => {
    const id = Number(event.lastEventId);
    if (id > 0) localStorage.setItem(STORAGE_KEY, String(id));
    backoffIndex.current = 0;
    setConnectionState('connected');

    const cb = callbacksRef.current;
    let payload: unknown;
    try { payload = JSON.parse(event.data); } catch { return; }

    switch (event.type) {
      case 'POSITION': cb.onPosition?.(payload as Parameters<NonNullable<RealtimeCallbacks['onPosition']>>[0]); break;
      case 'STATE_TRANSITION': cb.onStateTransition?.(payload as Parameters<NonNullable<RealtimeCallbacks['onStateTransition']>>[0]); break;
      case 'ASSIGN': cb.onAssign?.(payload as Parameters<NonNullable<RealtimeCallbacks['onAssign']>>[0]); break;
      case 'REASSIGN': cb.onReassign?.(payload as Parameters<NonNullable<RealtimeCallbacks['onReassign']>>[0]); break;
      case 'METRICS_REFRESH': cb.onMetricsRefresh?.(payload as Parameters<NonNullable<RealtimeCallbacks['onMetricsRefresh']>>[0]); break;
    }
  }, []);

  const connect = useCallback(() => {
    const lastId = localStorage.getItem(STORAGE_KEY);
    const url = `${lastId ? `/api/realtime/stream` : '/api/realtime/stream'}`;
    const es = new EventSource(url);
    eventSourceRef.current = es;
    setConnectionState('reconnecting');

    es.onopen = () => { backoffIndex.current = 0; setConnectionState('connected'); };
    es.onerror = () => {
      setConnectionState('reconnecting');
      es.close();
      const delay = BACKOFF[Math.min(backoffIndex.current, BACKOFF.length - 1)];
      backoffIndex.current++;
      setTimeout(connect, delay);
    };

    const types = ['POSITION', 'STATE_TRANSITION', 'ASSIGN', 'REASSIGN', 'METRICS_REFRESH'];
    types.forEach((type) => es.addEventListener(type, handleEvent as EventListener));
  }, [handleEvent]);

  useEffect(() => {
    connect();
    return () => { eventSourceRef.current?.close(); };
  }, [connect]);

  return connectionState;
}