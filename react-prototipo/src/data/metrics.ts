import type { MetricsPeriod, TriageMetric } from '../domain/types';

export const triageMetricSeed: TriageMetric[] = [
  { color: 'Rojo fuerte', className: 'danger', cases: 18, arrival: 5, attention: 38 },
  { color: 'Rojo suave', className: 'danger', cases: 16, arrival: 6, attention: 35 },
  { color: 'Violeta', className: 'black', cases: 4, arrival: 2, attention: 12 },
  { color: 'Amarillo', className: 'yellow', cases: 58, arrival: 13, attention: 31 },
  { color: 'Celeste', className: 'blue', cases: 22, arrival: 18, attention: 25 },
  { color: 'Verde', className: 'ok', cases: 41, arrival: 21, attention: 19 },
  { color: 'Negro', className: 'black', cases: 3, arrival: 5, attention: 16 },
];
export const metricPeriodOptions: Array<{ value: MetricsPeriod; label: string; factor: number }> = [
  { value: '15m', label: 'Últimos 15 min', factor: 0.12 }, { value: '30m', label: 'Últimos 30 min', factor: 0.22 },
  { value: '1h', label: 'Última hora', factor: 0.38 }, { value: '6h', label: 'Últimas 6 horas', factor: 0.62 },
  { value: '12h', label: 'Últimas 12 horas', factor: 0.8 }, { value: '1d', label: 'Último día', factor: 1 },
  { value: '3d', label: 'Últimos 3 días', factor: 2.45 },
];