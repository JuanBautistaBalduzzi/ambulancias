import { ambulanceStatusClass, ambulanceStatusLabel } from '../../domain/presentation';
import type { DispatchModel } from '../../hooks/useDispatch';

type ResourceQueuesProps = Pick<DispatchModel,
  'ambulances' | 'selectedResourceId' | 'setSelectedResourceId' | 'ambulanceQueues' | 'selectedResource' |
  'returnToGuard' | 'setOutOfService' | 'selectedResourceQueue' | 'queueDropTargetId' |
  'setDraggedQueueIncidentId' | 'setQueueDropTargetId' | 'draggedQueueIncidentId' | 'reorderQueue'>;

export function ResourceQueues(p: ResourceQueuesProps) {
  const resource = p.selectedResource;
  return <div className="resource-management-layout">
    <section className="card panel"><div className="section-head"><h3>Ambulancias</h3><span className="badge ok">{p.ambulances.length} unidades</span></div>
      <div className="resource-unit-list">{p.ambulances.map((ambulance) => <button type="button" key={ambulance.id} className={ambulance.id === p.selectedResourceId ? 'resource-unit-row selected' : 'resource-unit-row'} onClick={() => p.setSelectedResourceId(ambulance.id)}>
        <span><strong>{ambulance.name}</strong><small>{ambulance.zone} · {ambulance.crew}</small></span><span className={`pill ${ambulanceStatusClass(ambulance)}`}>{ambulanceStatusLabel(ambulance)}</span><span className="queue-count">{p.ambulanceQueues[ambulance.id]?.length ?? 0} casos</span>
      </button>)}</div>
    </section>
    <section className="card panel resource-detail-panel">{resource && <>
      <div className="section-head"><div><h3>{resource.name}</h3><p>{resource.zone} · {resource.crew} · ETA {resource.eta}</p></div><span className={`pill ${ambulanceStatusClass(resource)}`}>{ambulanceStatusLabel(resource)}</span></div>
      <div className="unit-actions">{resource.state === 'Fuera de servicio' ? <><span>Motivo: <strong>{resource.outOfServiceReason}</strong></span><button className="action primary" onClick={() => p.returnToGuard(resource.id)}>Volver a guardia</button></> : <>
        <span className="subtle-label">Poner fuera de servicio</span>{(['Internación', 'Cargando nafta', 'Incidente'] as const).map((reason) => <button key={reason} className="action" onClick={() => p.setOutOfService(resource.id, reason)}>{reason}</button>)}
      </>}</div>
      <div className="section-head queue-heading"><div><h3>Cola de incidentes</h3><p>Arrastrá los casos para cambiar el orden de atención.</p></div><span className="badge">{p.selectedResourceQueue.length} en cola</span></div>
      <div className="unit-queue">{p.selectedResourceQueue.map((incident, index) => <article key={incident.id} className={incident.id === p.queueDropTargetId ? 'queue-incident drop-target' : 'queue-incident'} draggable
        onDragStart={() => p.setDraggedQueueIncidentId(incident.id)}
        onDragOver={(event) => { event.preventDefault(); p.setQueueDropTargetId(incident.id); }}
        onDrop={(event) => { event.preventDefault(); if (p.draggedQueueIncidentId) p.reorderQueue(resource.id, p.draggedQueueIncidentId, incident.id); p.setDraggedQueueIncidentId(null); p.setQueueDropTargetId(null); }}
        onDragEnd={() => { p.setDraggedQueueIncidentId(null); p.setQueueDropTargetId(null); }}>
        <span className="queue-position">{index + 1}</span><span><strong>{incident.nro}</strong><small>{incident.patient}</small></span><span className="queue-address">{incident.domicilio}</span>
      </article>)}{!p.selectedResourceQueue.length && <p className="empty-queue">La unidad no tiene incidentes en cola.</p>}</div>
    </>}</section>
  </div>;
}