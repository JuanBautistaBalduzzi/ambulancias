import { useState } from 'react';
import { metricPeriodOptions, triageMetricSeed } from '../data/metrics';
import type { Ambulance, MetricsPeriod, MetricsTab, Theme } from '../domain/types';

export function useMetrics(ambulances: Ambulance[], theme: Theme) {
  const [metricsTab, setMetricsTab] = useState<MetricsTab>('operacion');
  const [metricsZone, setMetricsZone] = useState('Todas');
  const [metricsPeriod, setMetricsPeriod] = useState<MetricsPeriod>('1d');
  const [metricsStartDate, setMetricsStartDate] = useState('2026-09-15');
  const [metricsEndDate, setMetricsEndDate] = useState('2026-09-16');
  const [metricsAmbulanceId, setMetricsAmbulanceId] = useState(ambulances[0]?.id ?? '');
  const periodFactor = metricsPeriod === 'custom'
    ? Math.max(0.4, Math.min(8, (Math.abs(new Date(metricsEndDate).getTime() - new Date(metricsStartDate).getTime()) / 86_400_000) + 1))
    : metricPeriodOptions.find((option) => option.value === metricsPeriod)?.factor ?? 1;
  const zoneFactor = metricsZone === 'Todas' ? 1 : metricsZone === 'Centro' ? 0.34 : metricsZone === 'Norte' ? 0.27 : metricsZone === 'Sur' ? 0.23 : 0.16;
  const metricScale = periodFactor * zoneFactor;
  const triageMetrics = triageMetricSeed.map((metric) => ({ ...metric, cases: Math.max(0, Math.round(metric.cases * metricScale)) }));
  const totalCases = triageMetrics.reduce((total, metric) => total + metric.cases, 0);
  const averageArrival = Math.round(triageMetrics.reduce((total, metric) => total + metric.arrival * metric.cases, 0) / Math.max(1, totalCases));
  const averageAttention = Math.round(triageMetrics.reduce((total, metric) => total + metric.attention * metric.cases, 0) / Math.max(1, totalCases));
  const recategorizedCases = Math.round(totalCases * 0.11);
  const timelineLabels = metricsPeriod === '3d' ? ['Día 1 00h', 'Día 1 12h', 'Día 2 00h', 'Día 2 12h', 'Día 3 00h', 'Ahora']
    : metricsPeriod === '1d' || metricsPeriod === 'custom' ? ['00h', '04h', '08h', '12h', '16h', '20h', 'Ahora'] : ['Inicio', '20%', '40%', '60%', '80%', 'Ahora'];
  const timelineCases = timelineLabels.map((_, index) => Math.max(0, Math.round((6 + ((index * 7) % 13)) * metricScale)));
  const selectedMetricsAmbulance = ambulances.find((ambulance) => ambulance.id === metricsAmbulanceId) ?? ambulances[0];
  const ambulanceIndex = Math.max(0, ambulances.findIndex((ambulance) => ambulance.id === metricsAmbulanceId));
  const ambulanceCaseCount = Math.max(0, Math.round((18 + ambulanceIndex * 3) * periodFactor));
  const ambulanceTriageCases = triageMetricSeed.map((metric, index) => Math.max(0, Math.round((metric.cases / 7 + ambulanceIndex - index) * periodFactor)));
  const chartGridColor = theme === 'dark' ? 'rgba(203, 213, 225, 0.12)' : 'rgba(52, 72, 92, 0.12)';
  const chartTextColor = theme === 'dark' ? '#cbd5e1' : '#43566b';
  const lineChartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { labels: { color: chartTextColor } } },
    scales: {
      x: { ticks: { color: chartTextColor }, grid: { color: chartGridColor } },
      y: { beginAtZero: true, ticks: { color: chartTextColor }, grid: { color: chartGridColor } },
    },
  };
  return {
    metricsTab, setMetricsTab, metricsZone, setMetricsZone, metricsPeriod, setMetricsPeriod,
    metricsStartDate, setMetricsStartDate, metricsEndDate, setMetricsEndDate,
    metricsAmbulanceId, setMetricsAmbulanceId, periodFactor, triageMetrics, totalCases,
    averageArrival, averageAttention, recategorizedCases, timelineLabels, timelineCases,
    selectedMetricsAmbulance, ambulanceIndex, ambulanceCaseCount, ambulanceTriageCases, chartTextColor, lineChartOptions,
  };
}
export type MetricsModel = ReturnType<typeof useMetrics>;