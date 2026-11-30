import type { Ambulance, OperatorIncident } from '../../domain/types';
import { triagePillClass } from '../../domain/presentation';
import { MapPreview } from '../shared/MapPreview';
import { ModalBackdrop } from '../shared/ModalBackdrop';

export interface IncidentModalProps {
  incident: OperatorIncident; ambulances: Ambulance[]; selectedAmbulanceId: string; reassigning: boolean;
  onSelectAmbulance: (id: string) => void; onReassigningChange: (value: boolean) => void;
  onConfirmAssignment: () => void; onMarkEnRoute: () => void; onClose: () => void;
}
export function IncidentModal({ incident: i, ambulances, selectedAmbulanceId, reassigning, onSelectAmbulance, onReassigningChange, onConfirmAssignment, onMarkEnRoute, onClose }: IncidentModalProps) {
  const closed = i.state === 'Cancelado' || i.state === 'Finalizado';
  const details = [
    ['Domicilio', i.domicilio], ['Zona/Barrio', i.barrio], ['Teléfono', i.telefono], ['Obra social', i.obraSocial],
    ['Afiliado', i.afiliado], ['Plan', i.plan], ['Copago', i.copago], ['Estado', i.state],
    ['Recurso necesario', i.recursoNecesario], ['Receptor', i.receptor], ['Despachador', i.despachador],
    ['Hora envío', i.horaEnvio], ['Hora recepción', i.horaRecepcion],
  ];
  return <ModalBackdrop title={`Incidente ${i.nro}`} badge={i.category} description="Toda la info del caso arriba; abajo, el mapa y la asignación del móvil." onClose={onClose}>
    <div className="assignment-modal-grid">
      <div className="card panel assignment-list-panel"><div className="subtle-label">Paciente</div>
        <div className="assignment-box"><strong>{i.title}</strong><span>{i.sexo === 'F' ? 'Femenino' : 'Masculino'} · {i.edad} · <span className={`pill ${triagePillClass(i.triageColor)}`}>Triage {i.triageColor}</span></span></div>
        <div className="mini-table">{details.map(([label, value]) => <div key={label}>{label} <strong>{value}</strong></div>)}</div>
        <div className="subtle-label">Asignación</div>
        {closed ? <div className="assignment-box"><strong>Caso {i.state.toLowerCase()}</strong><span>La unidad {i.ambulance} ya no tiene este incidente en su cola.</span></div>
          : i.state === 'Pendiente' || reassigning ? <>
            <div className="ambulance-list">{ambulances.filter((ambulance) => ambulance.state !== 'Fuera de servicio').slice().sort((a, b) => Number(b.id === i.ambulance) - Number(a.id === i.ambulance)).map((ambulance) => <button key={ambulance.id} className={selectedAmbulanceId === ambulance.id ? 'ambulance-option active' : 'ambulance-option'} onClick={() => onSelectAmbulance(ambulance.id)}>
              <div className="ambulance-option-main"><strong>{ambulance.name}</strong><span>{ambulance.zone} · {ambulance.state} · ETA {ambulance.eta}</span></div>
              <div className="ambulance-option-side">{ambulance.id === i.ambulance && <span className="pill blue">Sugerida</span>}{selectedAmbulanceId === ambulance.id && <span className="pill ok">Elegida</span>}</div>
            </button>)}</div>
            <div className="button-row assignment-actions"><button className="action primary" onClick={onConfirmAssignment}>Asignar elegida</button>{i.state !== 'Pendiente' && <button className="action" onClick={() => onReassigningChange(false)}>Cancelar cambio</button>}</div>
          </> : <>
            <div className="assignment-box"><strong>Móvil asignado: {i.ambulance}</strong><span>Estado {i.state}</span></div>
            <div className="button-row assignment-actions"><button className="action" onClick={() => onReassigningChange(true)}>Reasignar móvil</button>{i.state === 'Asignado' && <button className="action primary" onClick={onMarkEnRoute}>Marcar en camino</button>}</div>
          </>}
        <div className="button-row assignment-actions"><button className="action" onClick={onClose}>Cerrar</button></div>
      </div>
      <div className="card panel assignment-map-panel"><div className="section-head"><div><div className="subtle-label">Mapa</div><h3>Ubicación y recorrido</h3></div><span className="badge blue">Tiempo real</span></div>
        <MapPreview assignment caption={closed ? `Caso ${i.state.toLowerCase()}: sin recorrido activo.` : i.state === 'Pendiente' ? 'Caso sin asignar: elegí abajo el móvil y su ETA.' : `Móvil ${i.ambulance} en ruta hacia ${i.domicilio}.`} />
      </div>
    </div>
  </ModalBackdrop>;
}