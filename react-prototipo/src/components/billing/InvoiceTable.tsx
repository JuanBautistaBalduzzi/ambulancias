import type { InvoiceRecord } from '../../domain/types';
interface InvoiceTableProps { rows: InvoiceRecord[]; preview?: boolean }
export function InvoiceTable({ rows, preview = false }: InvoiceTableProps) {
  return <div className={preview ? 'table generation-preview-table' : 'table billing-table'}>
    <div className={preview ? 'table-head generation-grid-head' : 'table-head billing-grid-head'}><span>Id</span>{!preview && <span>Período</span>}<span>Prestador</span><span>Servicios</span><span>Total</span>{!preview && <span>Estado</span>}</div>
    {rows.map((row) => <div className={preview ? 'table-row generation-grid-row' : 'table-row billing-grid-row'} key={row.id}><strong>{row.id}</strong>{!preview && <span>{row.period}</span>}<span>{row.provider}</span><span>{row.services}</span><span>{row.total}</span>{!preview && <span className="pill warn">{row.state}</span>}</div>)}
  </div>;
}