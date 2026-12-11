import type { RecentCase } from '../../domain/types';
export function RecentCasesTable({ cases }: { cases: RecentCase[] }) {
  return <div className="card panel"><div className="section-head"><h3>Últimos 10 casos</h3><span className="badge blue">Ingreso</span></div>
    <div className="table load-table"><div className="table-head load-grid-head"><span>Hora</span><span>Paciente</span><span>Obra social</span><span>Detalle</span><span>Estado</span></div>
      {cases.length === 0 ? <div className="table-row load-grid-row empty-row"><span>No hay casos cargados todavía. Cargá el primero con “Nuevo caso”.</span></div>
      : cases.map((item) => <div className="table-row load-grid-row" key={item.id}><strong>{item.time}</strong><span>{item.patient}<small>DNI {item.dni}</small></span><span>{item.obraSocial}<small>{item.afiliado} · {item.plan}</small></span><span>{item.detail}</span><span className={`pill ${item.mode === 'Emergencia' ? 'danger' : 'blue'}`}>{item.status}</span></div>)}
    </div>
  </div>;
}