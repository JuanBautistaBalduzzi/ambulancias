import type { ReactNode } from 'react';
export interface MetricCardProps { value: ReactNode; label: string; detail: ReactNode }
export function MetricCard({ value, label, detail }: MetricCardProps) {
  return <article className="metric-card card panel"><strong>{value}</strong><span>{label}</span><small>{detail}</small></article>;
}