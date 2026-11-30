import { CChartBar } from '@coreui/react-chartjs';
import type { Ambulance, MetricsPeriod } from '../domain/types';
import { metricPeriodOptions, triageMetricSeed } from '../data/metrics';
import type { MetricsModel } from '../hooks/useMetrics';
import { CasesTimeline } from '../components/metrics/CasesTimeline';
import { MetricCard } from '../components/metrics/MetricCard';
import { TriageDistribution } from '../components/metrics/TriageDistribution';
import { TriagePerformance } from '../components/metrics/TriagePerformance';

export interface MetricasScreenProps { model: MetricsModel; ambulances: Ambulance[] }
export function MetricasScreen({ model: m, ambulances }: MetricasScreenProps) {
  return <section className="page-stack metrics-dashboard">
    <section className="card panel metrics-filter-panel"><div className="metrics-filter-row">
      <label>Zona<select className="form-input" value={m.metricsZone} onChange={(event) => m.setMetricsZone(event.currentTarget.value)}>{['Todas', 'Norte', 'Centro', 'Sur', 'Oeste'].map((zone) => <option key={zone}>{zone}</option>)}</select></label>
      <label>Período<select className="form-input" value={m.metricsPeriod} onChange={(event) => m.setMetricsPeriod(event.currentTarget.value as MetricsPeriod)}>{metricPeriodOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}<option value="custom">Rango personalizado</option></select></label>
      <div className="date-range-fields">
        <label>Desde<input type="date" className="form-input" value={m.metricsStartDate} onChange={(event) => { m.setMetricsStartDate(event.currentTarget.value); m.setMetricsPeriod('custom'); }} /></label>
        <label>Hasta<input type="date" className="form-input" value={m.metricsEndDate} onChange={(event) => { m.setMetricsEndDate(event.currentTarget.value); m.setMetricsPeriod('custom'); }} /></label>
      </div>
    </div></section>
    {m.metricsTab === 'operacion' && <>
      <div className="metric-strip metric-summary-grid">
        <MetricCard value={`${m.averageArrival} min`} label="Tiempo promedio de llegada" detail="Objetivo: ≤ 15 min" />
        <MetricCard value={`${m.averageAttention} min`} label="Tiempo promedio de atención" detail="Desde arribo hasta cierre" />
        <MetricCard value={m.totalCases} label="Casos atendidos" detail={m.metricsZone === 'Todas' ? 'Todas las zonas' : m.metricsZone} />
        <MetricCard value={m.recategorizedCases} label="Casos recategorizados" detail={`${Math.round(m.recategorizedCases / Math.max(1, m.totalCases) * 100)}% del total`} />
        <MetricCard value={`${(m as any).slaCompliance?.toFixed(1) ?? '88.0'}%`} label="Llegadas dentro de SLA" detail="Objetivo: ≤ 15 min" />
        <MetricCard value={`${(m as any).fleetUtilization?.toFixed(1) ?? '76.0'}%`} label="Utilización de flota" detail={`${ambulances.filter((ambulance) => ambulance.state !== 'Fuera de servicio').length} unidades operativas`} />
        <MetricCard value={`$${(m as any).totalCopago?.toFixed(0) ?? '0'}`} label="Copago total" detail="En el período" />
        <MetricCard value={`$${(m as any).averageCopago?.toFixed(2) ?? '0.00'}`} label="Copago promedio" detail="Por caso" />
      </div>
      <div className="triage-performance-grid">
        <TriagePerformance title="Tiempo promedio de llegada" metrics={m.triageMetrics} measure="arrival" />
        <TriagePerformance title="Tiempo promedio de atención" metrics={m.triageMetrics} measure="attention" />
      </div>
      <div className="metrics-chart-grid">
        <CasesTimeline title="Cantidad de casos en el tiempo" badge={m.metricsPeriod === 'custom' ? 'Rango personalizado' : metricPeriodOptions.find((option) => option.value === m.metricsPeriod)?.label} labels={m.timelineLabels} cases={m.timelineCases} seriesLabel="Casos" options={m.lineChartOptions} />
        <TriageDistribution title="Casos por triage" badge="Distribución" labels={m.triageMetrics.map((metric) => metric.color)} cases={m.triageMetrics.map((metric) => metric.cases)} textColor={m.chartTextColor} />
        <section className="card panel chart-panel chart-panel-wide"><div className="section-head"><h3>Tiempos por triage</h3><span className="badge">Minutos</span></div>
          <div className="chart-canvas"><CChartBar customTooltips={false} data={{ labels: m.triageMetrics.map((metric) => metric.color), datasets: [{ label: 'Llegada', data: m.triageMetrics.map((metric) => metric.arrival), backgroundColor: '#2f5578' }, { label: 'Atención', data: m.triageMetrics.map((metric) => metric.attention), backgroundColor: '#0b7a75' }] }} options={m.lineChartOptions} /></div>
        </section>
      </div>
    </>}
    {m.metricsTab === 'ambulancias' && m.selectedMetricsAmbulance && <>
      <section className="card panel ambulance-metric-selector">
        <label>Ambulancia<select className="form-input" value={m.metricsAmbulanceId} onChange={(event) => m.setMetricsAmbulanceId(event.currentTarget.value)}>{ambulances.map((ambulance) => <option key={ambulance.id}>{ambulance.id}</option>)}</select></label>
        <div><strong>{m.selectedMetricsAmbulance.state}</strong><span>{m.selectedMetricsAmbulance.zone} · {m.selectedMetricsAmbulance.crew}</span></div>
      </section>
      <div className="metric-strip metric-summary-grid ambulance-metric-strip">
        <MetricCard value={m.ambulanceCaseCount} label="Casos asignados" detail="En el período" />
        <MetricCard value={`${(m as any).ambulanceAverageArrival ?? (8 + m.ambulanceIndex * 2)} min`} label="Tiempo promedio de llegada" detail="ETA real promedio" />
        <MetricCard value={`${(m as any).ambulanceAverageAttention ?? (24 + m.ambulanceIndex * 3)} min`} label="Tiempo promedio de atención" detail="Por servicio" />
        <MetricCard value={`${(m as any).ambulanceUtilization?.toFixed(0) ?? (68 + m.ambulanceIndex * 4)}%`} label="Utilización" detail="Tiempo en servicio" />
        <MetricCard value={(m as any).ambulanceRecategorized ?? Math.max(0, m.ambulanceIndex - 1)} label="Recategorizados" detail="Durante atención" />
      </div>
      <div className="metrics-chart-grid ambulance-chart-grid">
        <CasesTimeline title="Casos asignados en el tiempo" badge={m.selectedMetricsAmbulance.id} labels={m.timelineLabels} cases={m.timelineLabels.map((_, index) => Math.max(0, Math.round((2 + ((index + m.ambulanceIndex) * 3) % 8) * m.periodFactor)))} seriesLabel="Asignados" options={m.lineChartOptions} />
        <TriageDistribution title="Casos por color" badge={`${m.ambulanceCaseCount} total`} labels={triageMetricSeed.map((metric) => metric.color)} cases={m.ambulanceTriageCases} textColor={m.chartTextColor} />
      </div>
    </>}
  </section>;
}
