import { incidentColumns } from '../../data/dispatch';
import { incidentStatusClass, triagePillClass } from '../../domain/presentation';
import type { Ambulance } from '../../domain/types';
import type { DispatchModel } from '../../hooks/useDispatch';
import type { UnitPositionResponse } from '../../api/client';
import { haversineKm, computeEtaMin } from '../../api/mapUtils';
import { shareCase } from '../../utils/shareCase';

export type IncidentTableProps = Pick<DispatchModel,
  'filteredIncidents' | 'incidentSort' | 'toggleIncidentSort' | 'expandedIncidentId' |
  'dragOverIncidentId' | 'incidentMenuId' | 'toggleRowExpand' | 'openCaseModal' |
  'draggedAmbulanceId' | 'setDragOverIncidentId' | 'assignAmbulanceToIncident' |
  'setDraggedAmbulanceId' | 'setIncidentMenuId' | 'setIncidentState'> & { ambulances: Ambulance[]; unitPositions: UnitPositionResponse[] };

export function IncidentTable(p: IncidentTableProps) {
  const unitName = (id: string) => p.ambulances.find((a) => a.id === id)?.name ?? id;
  const computeEta = (incident: typeof p.filteredIncidents[number]): string => {
    if (incident.ambulance === 'Sin asignar' || incident.lat == null || incident.lng == null) return '—';
    const pos = p.unitPositions.find((pp) => pp.ambulanceId === Number(incident.ambulance));
    if (!pos) return '—';
    const dist = haversineKm(pos.latitude, pos.longitude, incident.lat, incident.lng);
    return `${computeEtaMin(dist)} min`;
  };
  return <div className="table operator-table">
    <div className="table-head incident-grid-head">
      {incidentColumns.map((column) => <button type="button" key={column.key}
        className={p.incidentSort.column === column.key ? 'sortable-head active' : 'sortable-head'}
        onClick={() => p.toggleIncidentSort(column.key)}>
        {column.label}{p.incidentSort.column === column.key && <span className="sort-arrow">{p.incidentSort.direction === 'asc' ? '▲' : '▼'}</span>}
      </button>)}
    </div>
    {p.filteredIncidents.map((incident) => <div role="button" tabIndex={0} key={incident.id}
      className={['table-row incident-grid-row', incident.id === p.expandedIncidentId ? 'expanded' : '', incident.id === p.dragOverIncidentId ? 'drop-target' : '', incident.id === p.incidentMenuId ? 'menu-open' : ''].join(' ').trim()}
      aria-expanded={incident.id === p.expandedIncidentId}
      onClick={() => p.toggleRowExpand(incident.id)} onDoubleClick={() => p.openCaseModal(incident)}
      onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); p.toggleRowExpand(incident.id); } }}
      onDragOver={(event) => { if (!p.draggedAmbulanceId) return; event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; p.setDragOverIncidentId(incident.id); }}
      onDragLeave={() => p.setDragOverIncidentId((current) => current === incident.id ? null : current)}
      onDrop={(event) => {
        event.preventDefault();
        const ambulanceId = event.dataTransfer.getData('text/ambulance-id') || p.draggedAmbulanceId;
        if (ambulanceId) p.assignAmbulanceToIncident(incident.id, ambulanceId);
        p.setDragOverIncidentId(null); p.setDraggedAmbulanceId(null);
      }}>
      <span className={`pill ${triagePillClass(incident.triageColor)}`}>{incident.triageColor}</span>
      <strong>{incident.nro}</strong><span className="cell-truncate">{incident.domicilio}</span>
      <span className="cell-truncate">{incident.title}</span><span>{incident.edad}</span>
      <span className="cell-truncate">{incident.barrio}</span><span>{incident.ambulance !== 'Sin asignar' ? unitName(incident.ambulance) : '—'}</span><span>{incident.delay}m</span>
      <span className="incident-status-cell">
        <span className={`pill ${incidentStatusClass(incident.state)}`}>{incident.state}</span>
        {incident.state === 'Finalizado' && <button type="button" className="icon-action share-btn" aria-label={`Compartir caso ${incident.nro}`} title="Compartir por WhatsApp" onClick={(event) => { event.stopPropagation(); shareCase(incident, p.ambulances); }}><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.05-.52-.099-.149-.867-1.931-1.187-2.648-.297-.713-.5-.12-.672-.12-.173 0-.371.018-.52.149-.149.131-.713.867-.867 2.39-.149 1.523.198 3.052.521 4.052.322.998 1.665 3.968 3.968 5.948.297.298.595.596.893.893.297.298.595.596.893.893.998.998 2.39 1.665 4.052 1.965 1.523.149 2.648-.867 2.648-.867s.297-.298.446-.446c.149-.149.297-.298.297-.497 0-.198-.099-.371-.297-.497z"/><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.1 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm0 18.15c-1.52 0-3.01-.41-4.3-1.18l-.31-.18-3.12.82.83-3.04-.2-.31c-.84-1.35-1.28-2.91-1.28-4.49 0-4.54 3.7-8.24 8.24-8.24s8.24 3.7 8.24 8.24-3.7 8.24-8.24 8.24z"/></svg></button>}
        <button type="button" className="icon-action incident-menu-trigger" aria-label={`Cambiar estado del incidente ${incident.nro}`} title="Cambiar estado"
          onClick={(event) => { event.stopPropagation(); p.setIncidentMenuId((current) => current === incident.id ? null : incident.id); }}
          onDoubleClick={(event) => event.stopPropagation()}>⋮</button>
        {p.incidentMenuId === incident.id && <span className="incident-status-menu" onClick={(event) => event.stopPropagation()} onDoubleClick={(event) => event.stopPropagation()}>
          {(['Pendiente', 'Asignado', 'En camino', 'En domicilio', 'En servicio', 'Finalizado', 'Cancelado'] as const).map((state) => <button key={state} className={state === 'Cancelado' ? 'danger-action' : undefined} onClick={() => p.setIncidentState(incident.id, state)}>{state === 'Cancelado' ? 'Cancelar' : state}</button>)}
        </span>}
      </span>
      {incident.id === p.expandedIncidentId && <div className="incident-expanded-details">
        <span><strong>Paciente:</strong> {incident.patient}</span><span><strong>Zona:</strong> {incident.zone} · {incident.barrio}</span>
        <span><strong>Triage:</strong> {incident.triageColor}</span><span><strong>Unidad asignada:</strong> {incident.ambulance !== 'Sin asignar' ? unitName(incident.ambulance) : 'Sin asignar'}</span>
        <span><strong>ETA:</strong> {computeEta(incident)}</span><span><strong>Observación:</strong> {incident.note || 'Sin observaciones'}</span>
      </div>}
    </div>)}
    {!p.filteredIncidents.length && <div className="table-row incident-grid-row empty-row"><span>Sin resultados para esta búsqueda o filtros.</span></div>}
  </div>;
}