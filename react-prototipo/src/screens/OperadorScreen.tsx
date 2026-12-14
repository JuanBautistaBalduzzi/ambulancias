import type { DispatchModel } from '../hooks/useDispatch';
import { AmbulanceSidebar } from '../components/operator/AmbulanceSidebar';
import { IncidentFilters } from '../components/operator/IncidentFilters';
import { IncidentModal } from '../components/operator/IncidentModal';
import { IncidentTable } from '../components/operator/IncidentTable';
import { ResourceQueues } from '../components/operator/ResourceQueues';
import { useUnitPositions } from '../hooks/useUnitPositions';
import { LiveMap } from '../components/shared/LiveMap';
import { ambulanceColor } from '../api/mapUtils';

export interface OperadorScreenProps { model: DispatchModel; connectionState?: 'connected' | 'disconnected' | 'reconnecting' }
export function OperadorScreen({ model: m, connectionState = 'connected' }: OperadorScreenProps) {
  const badgeClass = connectionState === 'connected' ? 'badge blue' : connectionState === 'reconnecting' ? 'badge yellow' : 'badge danger';
  const badgeText = connectionState === 'connected' ? 'Tiempo real' : connectionState === 'reconnecting' ? 'Reconectando' : 'Desconectado';
  const { positions: unitPositions } = useUnitPositions(5000);
  return <section className="page-stack">
    {m.operatorTab === 'incidentes' && <div className={m.ambulancePanelOpen ? 'operator-incidents-layout' : 'operator-incidents-layout ambulance-panel-collapsed'}>
      <div className="card panel operator-incidents-panel">
        <div className="section-head"><h3>Incidentes asignados y por asignar</h3><div className="section-head-actions">{!m.ambulancePanelOpen && <button className="action" onClick={() => m.setAmbulancePanelOpen(true)}>Mostrar ambulancias</button>}<span className="badge">Tabla</span></div></div>
        <IncidentFilters operatorFilters={m.operatorFilters} setOperatorFilters={m.setOperatorFilters} incidentSearch={m.incidentSearch} setIncidentSearch={m.setIncidentSearch} />
        <IncidentTable {...m} ambulances={m.ambulances} unitPositions={unitPositions} />
      </div>
      {m.ambulancePanelOpen && <AmbulanceSidebar {...m} />}
    </div>}
    {m.operatorTab === 'monitoreo' && <div className="operator-monitor-grid">
      <div className="card panel big-map-panel"><div className="section-head"><h3>Monitoreo en mapa</h3><span className={badgeClass}>{badgeText}</span></div><LiveMap ambulancePositions={unitPositions} className="live-map-container" /></div>
      <div className="card panel"><div className="section-head"><h3>Estado de flota</h3><span className="badge">Resumen</span></div><div className="stack">{m.ambulances.map((ambulance) => <div className="resource-row" key={ambulance.id}><span className="fleet-color-dot" style={{ background: ambulanceColor(ambulance.id) }} /><strong>{ambulance.name}</strong><span>{ambulance.crew || ambulance.zone}</span><span>{ambulance.state}</span><span>{ambulance.eta}</span></div>)}</div></div>
    </div>}
    {m.operatorTab === 'recursos' && <ResourceQueues {...m} />}
    {m.caseModalIncident && <IncidentModal incident={m.caseModalIncident} ambulances={m.ambulances} selectedAmbulanceId={m.selectedAmbulanceId} reassigning={m.reassigning} onSelectAmbulance={m.setSelectedAmbulanceId} onReassigningChange={m.setReassigning} onConfirmAssignment={m.confirmAssignment} onMarkEnRoute={m.markEnRoute} onSetState={(state) => m.setIncidentState(m.caseModalIncident!.id, state)} onClose={m.closeCaseModal} />}
  </section>;
}
