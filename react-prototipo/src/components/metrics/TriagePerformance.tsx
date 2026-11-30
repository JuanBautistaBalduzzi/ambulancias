import type { TriageMetric } from '../../domain/types';
interface TriagePerformanceProps { title: string; metrics: TriageMetric[]; measure: 'arrival' | 'attention' }
export function TriagePerformance({ title, metrics, measure }: TriagePerformanceProps) {
  return <section className="card panel">
    <div className="section-head"><h3>{title}</h3><span className="badge">Por triage</span></div>
    <div className="triage-metric-list">{metrics.map((metric) => <div key={metric.color}><span className={`pill ${metric.className}`}>{metric.color}</span><strong>{metric[measure]} min</strong><small>{metric.cases} casos</small></div>)}</div>
  </section>;
}