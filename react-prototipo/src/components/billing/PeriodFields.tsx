interface PeriodFieldsProps { start: string; end: string; onStartChange: (value: string) => void; onEndChange: (value: string) => void; compact?: boolean }
export function PeriodFields({ start, end, onStartChange, onEndChange, compact = false }: PeriodFieldsProps) {
  const className = compact ? 'form-input compact-input' : 'form-input';
  return <div className={compact ? 'filter-bar' : 'stack'}>
    <input className={className} value={start} onChange={(event) => onStartChange(event.currentTarget.value)} placeholder="Fecha inicio" />
    <input className={className} value={end} onChange={(event) => onEndChange(event.currentTarget.value)} placeholder="Fecha fin" />
  </div>;
}