import { useState } from 'react';
import { CChartBar } from '@coreui/react-chartjs';
import type { Ambulance, MetricsPeriod, TriageMetric } from '../domain/types';
import { metricPeriodOptions } from '../data/metrics';
import { useMetricsBackend } from '../hooks/useMetricsBackend';
import type { MetricsResponse, AmbulanceMetricResponse } from '../api/client';
import { CasesTimeline } from '../components/metrics/CasesTimeline';
import { MetricCard } from '../components/metrics/MetricCard';
import { TriageDistribution } from '../components/metrics/TriageDistribution';
import { TriagePerformance } from '../components/metrics/TriagePerformance';

const TRIAGE_CLASS_MAP: Record<string, string> = {
  'Rojo fuerte': 'danger', 'Rojo suave': 'danger', 'Violeta': 'black',
  'Amarillo': 'yellow', 'Celeste': 'blue', 'Verde': 'ok', 'Negro': 'black',
};

function mapTriageMetrics(resp: MetricsResponse): TriageMetric[] {
  return resp.triageDistribution.map((t) => ({
    color: t.color,
    className: TRIAGE_CLASS_MAP[t.color] ?? 'black',
    cases: t.cases,
    arrival: t.arrival,
    attention: t.attention,
  }));
}

const lineChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true } },
};

export interface MetricasScreenProps { ambulances: Ambulance[] }
export function MetricasScreen({ ambulances }: MetricasScreenProps) {
  const [tab, setTab] = useState<'operacion' | 'ambulancias'>('operacion');
  const [zone, setZone] = useState('Todas');
  const [period, setPeriod] = useState<MetricsPeriod>('1d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [ambulanceId, setAmbulanceId] = useState('');

  const { metrics } = useMetricsBackend({
    zone,
    period: period === 'custom' ? '1d' : period,
    from: period === 'custom' && startDate ? startDate : undefined,
    to: period === 'custom' && endDate ? endDate : undefined,
  });

  if (!metrics) return <section className="page-stack metrics-dashboard"><p style={{ padding: 24 }}>Cargando métricas…</p></section>;

  const triageMetrics = mapTriageMetrics(metrics);
  const selectedAmb = ambulances.find((a) => a.id === ambulanceId) ?? ambulances[0];
  const ambMetric: AmbulanceMetricResponse | undefined = metrics.ambulanceMetrics.find(
    (a) => a.ambulanceId === Number(ambulanceId),
  );

  return <section className="page-stack metrics-dashboard">
    <section className="card panel metrics-filter-panel"><div className="metrics-filter-row">
      <label>Zona<select className="form-input" value={zone} onChange={(e) => setZone(e.currentTarget.value)}>{['Todas', 'Norte', 'Centro', 'Sur', 'Oeste'].map((z) => <option key={z}>{z}</option>)}</select></label>
      <label>Período<select className="form-input" value={period} onChange={(e) => setPeriod(e.currentTarget.value as MetricsPeriod)}>{metricPeriodOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}<option value="custom">Rango personalizado</option></select></label>
      <div className="date-range-fields">
        <label>Desde<input type="date" className="form-input" value={startDate} onChange={(e) => { setStartDate(e.currentTarget.value); setPeriod('custom'); }} /></label>
        <label>Hasta<input type="date" className="form-input" value={endDate} onChange={(e) => { setEndDate(e.currentTarget.value); setPeriod('custom'); }} /></label>
      </div>
      <div className="metrics-tab-toggle">
        <button className={tab === 'operacion' ? 'action primary' : 'action'} onClick={() => setTab('operacion')}>Operación</button>
        <button className={tab === 'ambulancias' ? 'action primary' : 'action'} onClick={() => setTab('ambulancias')}>Ambulancias</button>
      </div>
    </div></section>
    {tab === 'operacion' && <>
      <div className="metric-strip metric-summary-grid">
        <MetricCard value={`${metrics.averageArrival} min`} label="Tiempo promedio de llegada" detail="Objetivo: ≤ 15 min" />
        <MetricCard value={`${metrics.averageAttention} min`} label="Tiempo promedio de atención" detail="Desde arribo hasta cierre" />
        <MetricCard value={metrics.totalCases} label="Casos atendidos" detail={zone === 'Todas' ? 'Todas las zonas' : zone} />
        <MetricCard value={metrics.recategorizedCases} label="Casos recategorizados" detail={`${Math.round(metrics.recategorizedCases / Math.max(1, metrics.totalCases) * 100)}% del total`} />
        <MetricCard value={`${metrics.slaCompliance.toFixed(1)}%`} label="Llegadas dentro de SLA" detail="Objetivo: ≤ 15 min" />
        <MetricCard value={`${metrics.fleetUtilization.toFixed(1)}%`} label="Utilización de flota" detail={`${ambulances.filter((a) => a.state !== 'Fuera de servicio').length} unidades operativas`} />
        <MetricCard value={`$${metrics.totalCopago.toFixed(0)}`} label="Copago total" detail="En el período" />
        <MetricCard value={`$${metrics.averageCopago.toFixed(2)}`} label="Copago promedio" detail="Por caso" />
      </div>
      <div className="triage-performance-grid">
        <TriagePerformance title="Tiempo promedio de llegada" metrics={triageMetrics} measure="arrival" />
        <TriagePerformance title="Tiempo promedio de atención" metrics={triageMetrics} measure="attention" />
      </div>
      <div className="metrics-chart-grid">
        <CasesTimeline title="Cantidad de casos en el tiempo" badge={period === 'custom' ? 'Rango personalizado' : metricPeriodOptions.find((o) => o.value === period)?.label} labels={metrics.timelineLabels} cases={metrics.casesTimeline} seriesLabel="Casos" options={lineChartOptions} />
        <TriageDistribution title="Casos por triage" badge="Distribución" labels={triageMetrics.map((m) => m.color)} cases={triageMetrics.map((m) => m.cases)} textColor="#e4e7ec" />
        <section className="card panel chart-panel chart-panel-wide"><div className="section-head"><h3>Tiempos por triage</h3><span className="badge">Minutos</span></div>
          <div className="chart-canvas"><CChartBar customTooltips={false} data={{ labels: triageMetrics.map((m) => m.color), datasets: [{ label: 'Llegada', data: triageMetrics.map((m) => m.arrival), backgroundColor: '#2f5578' }, { label: 'Atención', data: triageMetrics.map((m) => m.attention), backgroundColor: '#0b7a75' }] }} options={lineChartOptions} /></div>
        </section>
      </div>
    </>}
    {tab === 'ambulancias' && selectedAmb && <>
      <section className="card panel ambulance-metric-selector">
        <label>Ambulancia<select className="form-input" value={ambulanceId} onChange={(e) => setAmbulanceId(e.currentTarget.value)}>{ambulances.map((a) => <option key={a.id}>{a.id}</option>)}</select></label>
        <div><strong>{selectedAmb.state}</strong><span>{selectedAmb.zone} · {selectedAmb.crew}</span></div>
      </section>
      <div className="metric-strip metric-summary-grid ambulance-metric-strip">
        <MetricCard value={ambMetric?.caseCount ?? 0} label="Casos asignados" detail="En el período" />
        <MetricCard value={`${ambMetric?.averageArrival ?? 0} min`} label="Tiempo promedio de llegada" detail="ETA real promedio" />
        <MetricCard value={`${ambMetric?.averageAttention ?? 0} min`} label="Tiempo promedio de atención" detail="Por servicio" />
        <MetricCard value={`${(ambMetric?.utilization ?? 0).toFixed(0)}%`} label="Utilización" detail="Tiempo en servicio" />
        <MetricCard value={ambMetric?.recategorized ?? 0} label="Recategorizados" detail="Durante atención" />
      </div>
      <div className="metrics-chart-grid ambulance-chart-grid">
        <CasesTimeline title="Casos asignados en el tiempo" badge={selectedAmb.id} labels={metrics.timelineLabels} cases={metrics.casesTimeline} seriesLabel="Asignados" options={lineChartOptions} />
        <TriageDistribution title="Casos por color" badge={`${ambMetric?.caseCount ?? 0} total`} labels={triageMetrics.map((m) => m.color)} cases={triageMetrics.map((m) => m.cases)} textColor="#e4e7ec" />
      </div>
    </>}
  </section>;
}
