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
        {incident.state === 'Finalizado' && <button type="button" className="icon-action share-btn" aria-label={`Compartir caso ${incident.nro}`} title="Compartir por WhatsApp" onClick={(event) => { event.stopPropagation(); shareCase(incident, p.ambulances); }}>📤</button>}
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