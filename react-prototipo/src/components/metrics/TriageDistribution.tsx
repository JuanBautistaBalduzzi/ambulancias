import { CChartDoughnut } from '@coreui/react-chartjs';
interface TriageDistributionProps { title: string; badge: string; labels: string[]; cases: number[]; textColor: string }
export function TriageDistribution({ title, badge, labels, cases, textColor }: TriageDistributionProps) {
  return <section className="card panel chart-panel">
    <div className="section-head"><h3>{title}</h3><span className="badge">{badge}</span></div>
    <div className="chart-canvas"><CChartDoughnut customTooltips={false}
      data={{ labels, datasets: [{ data: cases, backgroundColor: ['#bf4d4d', '#c4a014', '#1a8f5d', '#202126'] }] }}
      options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: textColor } } } }} />
    </div>
  </section>;
}