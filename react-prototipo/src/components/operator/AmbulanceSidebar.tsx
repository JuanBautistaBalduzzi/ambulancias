import { ambulanceStatusClass, ambulanceStatusLabel } from '../../domain/presentation';
import type { DispatchModel } from '../../hooks/useDispatch';

type AmbulanceSidebarProps = Pick<DispatchModel,
  'setAmbulancePanelOpen' | 'setAmbulanceMenuId' | 'ambulanceStatusFilter' | 'setAmbulanceStatusFilter' |
  'filteredAmbulances' | 'draggedAmbulanceId' | 'setDraggedAmbulanceId' | 'setDragOverIncidentId' |
  'ambulanceMenuId' | 'setOperationalState' | 'setUnavailableState'>;

export function AmbulanceSidebar(p: AmbulanceSidebarProps) {
  return <aside className="card panel ambulance-sidebar">
    <div className="section-head"><h3>Ambulancias</h3><button className="icon-action" type="button" title="Ocultar panel de ambulancias" aria-label="Ocultar panel de ambulancias" onClick={() => { p.setAmbulancePanelOpen(false); p.setAmbulanceMenuId(null); }}>×</button></div>
    <div className="field-row ambulance-filter-box"><label>Filtrar por estado</label>
      <select className="form-input compact-select" value={p.ambulanceStatusFilter} onChange={(event) => p.setAmbulanceStatusFilter(event.currentTarget.value)}>
        {['Todos', 'Disponible', 'En servicio', 'En camino', 'Reservada', 'Fuera de servicio'].map((state) => <option key={state}>{state}</option>)}
      </select>
    </div>
    <p className="hint">Arrastrá una ambulancia y soltala sobre un incidente para asignarla al toque.</p>
    <div className="ambulance-sidebar-list">{p.filteredAmbulances.map((ambulance) => <article key={ambulance.id}
      className={ambulance.id === p.draggedAmbulanceId ? 'ambulance-sidebar-card dragging' : 'ambulance-sidebar-card'}
      draggable={ambulance.state !== 'Fuera de servicio'}
      onDragStart={(event) => {
        if (ambulance.state === 'Fuera de servicio') { event.preventDefault(); return; }
        event.dataTransfer.setData('text/ambulance-id', ambulance.id); event.dataTransfer.effectAllowed = 'copy'; p.setDraggedAmbulanceId(ambulance.id);
      }} onDragEnd={() => { p.setDraggedAmbulanceId(null); p.setDragOverIncidentId(null); }}>
      <div className="ambulance-sidebar-top"><strong>{ambulance.name}</strong><span className="ambulance-sidebar-meta">{ambulance.zone} · ETA {ambulance.eta}</span>
        <div className="ambulance-card-actions"><span className={`pill ${ambulanceStatusClass(ambulance)}`}>{ambulanceStatusLabel(ambulance)}</span>
          <button type="button" className="icon-action ambulance-menu-trigger" aria-label={`Cambiar estado de ${ambulance.name}`} title="Cambiar estado" onClick={(event) => { event.stopPropagation(); p.setAmbulanceMenuId((current) => current === ambulance.id ? null : ambulance.id); }}>⋮</button>
          {p.ambulanceMenuId === ambulance.id && <div className="ambulance-status-menu" onClick={(event) => event.stopPropagation()}>
            {(['Disponible', 'En camino', 'En servicio'] as const).map((state) => <button key={state} onClick={() => p.setOperationalState(ambulance.id, state)}>{state}</button>)}
            {(['Internación', 'Cargando nafta', 'Incidente'] as const).map((reason) => <button key={reason} onClick={() => p.setUnavailableState(ambulance.id, reason)}>{reason}</button>)}
          </div>}
        </div>
      </div>
    </article>)}{p.filteredAmbulances.length === 0 && <p className="hint">No hay ambulancias con este estado.</p>}</div>
  </aside>;
}