import { CChartLine } from '@coreui/react-chartjs';
import type { MetricsModel } from '../../hooks/useMetrics';
interface CasesTimelineProps {
  title: string; badge?: string; labels: string[]; cases: number[]; seriesLabel: string;
  options: MetricsModel['lineChartOptions'];
}
export function CasesTimeline({ title, badge, labels, cases, seriesLabel, options }: CasesTimelineProps) {
  return <section className="card panel chart-panel chart-panel-wide">
    <div className="section-head"><h3>{title}</h3><span className="badge blue">{badge}</span></div>
    <div className="chart-canvas"><CChartLine customTooltips={false}
      data={{ labels, datasets: [{ label: seriesLabel, data: cases, borderColor: '#0b7a75', backgroundColor: 'rgba(11,122,117,.18)', fill: true, tension: 0.35 }] }} options={options} />
    </div>
  </section>;
}