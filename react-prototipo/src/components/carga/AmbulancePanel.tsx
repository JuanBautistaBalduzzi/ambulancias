import type { Ambulance, AmbulanceDraft } from '../../domain/types';
import { ambulanceStatusClass, ambulanceStatusLabel } from '../../domain/presentation';
import { getPersonnelRole, type Personnel } from '../../types/personnel';

export interface AmbulancePanelProps {
  ambulances: Ambulance[];
  personnel: Personnel[];
  draft: AmbulanceDraft;
  onDraftChange: (patch: Partial<AmbulanceDraft>) => void;
  onAddAmbulance: () => void;
}

export function AmbulancePanel({ ambulances, personnel, draft, onDraftChange, onAddAmbulance }: AmbulancePanelProps) {
  return <section className="card panel resource-load-panel">
    <div className="section-head"><h3>Alta de ambulancia</h3><span className="badge blue">Unidad</span></div>
    <div className="resource-form-grid">
      <label>ID de unidad<input className="form-input" placeholder="Ej. F-09" value={draft.id} onChange={(event) => {
        const value = event.currentTarget.value;
        onDraftChange({ id: value });
      }} /></label>
      <label>Zona<select className="form-input" value={draft.zone} onChange={(event) => {
        const value = event.currentTarget.value;
        onDraftChange({ zone: value });
      }}><option>Norte</option><option>Centro</option><option>Sur</option><option>Oeste</option></select></label>
      <label>ETA base<input className="form-input" value={draft.eta} onChange={(event) => {
        const value = event.currentTarget.value;
        onDraftChange({ eta: value });
      }} /></label>
      <label>Dotación / responsable<select className="form-input" value={draft.crew} onChange={(event) => {
        const value = event.currentTarget.value;
        onDraftChange({ crew: value });
      }}>
        <option value="">Sin asignar</option>
        {personnel.map((member) => <option key={member.id} value={`${member.firstName} ${member.lastName} · ${getPersonnelRole(member.role).label}`}>
          {member.firstName} {member.lastName} · {getPersonnelRole(member.role).label} · DNI {member.dni}
        </option>)}
      </select></label>
    </div>
    <button className="action primary" onClick={onAddAmbulance}>Agregar ambulancia</button>
    <div className="resource-record-list">
      {ambulances.map((ambulance) => <div className="resource-record" key={ambulance.id}>
        <span><strong>{ambulance.id}</strong><small>{ambulance.zone} · {ambulance.crew || 'Sin dotación'}</small></span>
        <span className={`pill ${ambulanceStatusClass(ambulance)}`}>{ambulanceStatusLabel(ambulance)}</span>
      </div>)}
    </div>
  </section>;
}