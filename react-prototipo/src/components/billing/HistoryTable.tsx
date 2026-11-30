import type { LiquidationRecord } from '../../domain/types';
interface HistoryTableProps { title: string; rows: LiquidationRecord[]; statusClass: string }
export function HistoryTable({ title, rows, statusClass }: HistoryTableProps) {
  return <div><h4>{title}</h4><div className="table history-table">
    <div className="table-head history-grid-head"><span>Id</span><span>Período</span><span>Prestador</span><span>Total</span><span>Estado</span></div>
    {rows.map((row) => <div className="table-row history-grid-row" key={row.id}><strong>{row.id}</strong><span>{row.period}</span><span>{row.provider}</span><span>{row.total}</span><span className={`pill ${statusClass}`}>{row.state}</span></div>)}
  </div></div>;
}