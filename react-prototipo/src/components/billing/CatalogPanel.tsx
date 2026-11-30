import type { CatalogDraft, CatalogRow } from '../../domain/types';

export interface CatalogPanelProps {
  rows: CatalogRow[];
  draft: CatalogDraft;
  onDraftChange: (patch: Partial<CatalogDraft>) => void;
  onAddRow: () => void;
}

export function CatalogPanel({ rows, draft, onDraftChange, onAddRow }: CatalogPanelProps) {
  return <div className="card panel">
    <div className="section-head"><h3>Catálogo de costos</h3><span className="badge">Precios</span></div>
    <div className="catalog-form">
      <select className="form-input compact-select" value={draft.type} onChange={(event) => {
        const value = event.currentTarget.value;
        onDraftChange({ type: value });
      }}><option>Emergencia</option><option>Traslado</option><option>Extra</option></select>
      <select className="form-input compact-select" value={draft.provider} onChange={(event) => {
        const value = event.currentTarget.value;
        onDraftChange({ provider: value });
      }}><option>General</option><option>PAMI</option><option>OSDE</option><option>Swiss Medical</option></select>
      <input className="form-input compact-input" value={draft.concept} onChange={(event) => {
        const value = event.currentTarget.value;
        onDraftChange({ concept: value });
      }} placeholder="Concepto" />
      <input className="form-input compact-input" value={draft.price} onChange={(event) => {
        const value = event.currentTarget.value;
        onDraftChange({ price: value });
      }} placeholder="Precio" />
      <button className="action primary" onClick={onAddRow}>Agregar</button>
    </div>
    <div className="table catalog-table">
      <div className="table-head catalog-grid-head"><span>Tipo</span><span>Prestador</span><span>Concepto</span><span>Precio</span></div>
      {rows.map((row) => <div className="table-row catalog-grid-row" key={row.id}>
        <strong>{row.type}</strong><span>{row.provider}</span><span>{row.concept}</span><span>{row.price}</span>
      </div>)}
    </div>
  </div>;
}