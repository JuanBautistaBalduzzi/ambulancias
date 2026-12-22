import { useState, useEffect } from 'react';
import type { Ambulance, OperatorIncident } from '../../domain/types';
import { triagePillClass } from '../../domain/presentation';
import { ModalBackdrop } from '../shared/ModalBackdrop';
import { apiGet, STATE_MAP, type IncidentTraceResponse } from '../../api/client';
import { useUnitPositions } from '../../hooks/useUnitPositions';
import { LiveMap } from '../shared/LiveMap';
import { haversineKm, computeEtaMin } from '../../api/mapUtils';

function formatDuration(seconds: number | null): string {
  if (seconds == null) return '—';
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m < 60) return s > 0 ? `${m}m ${s}s` : `${m}m`;
  const h = Math.floor(m / 60);
  const remM = m % 60;
  return remM > 0 ? `${h}h ${remM}m` : `${h}h`;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function stateLabel(apiState: string | null): string {
  if (!apiState) return 'Inicio';
  return STATE_MAP[apiState] ?? apiState;
}

export interface IncidentModalProps {
  incident: OperatorIncident; ambulances: Ambulance[]; selectedAmbulanceId: string; reassigning: boolean;
  onSelectAmbulance: (id: string) => void; onReassigningChange: (value: boolean) => void;
  onConfirmAssignment: () => void; onMarkEnRoute: () => void; onSetState: (state: OperatorIncident['state']) => void; onClose: () => void;
}
export function IncidentModal({ incident: i, ambulances, selectedAmbulanceId, reassigning, onSelectAmbulance, onReassigningChange, onConfirmAssignment, onMarkEnRoute, onSetState, onClose }: IncidentModalProps) {
  const [trace, setTrace] = useState<IncidentTraceResponse | null>(null);
  const [etaMin, setEtaMin] = useState<number | null>(null);
  const [incidentLoc, setIncidentLoc] = useState<{ lat: number; lng: number } | null>(
    i.lat != null && i.lng != null ? { lat: i.lat, lng: i.lng } : null,
  );
  const { positions: unitPositions } = useUnitPositions(5000);
  const closed = i.state === 'Cancelado' || i.state === 'Finalizado';

  useEffect(() => {
    if (i.lat != null && i.lng != null) {
      setIncidentLoc({ lat: i.lat, lng: i.lng });
    }
  }, [i.lat, i.lng]);

  useEffect(() => {
    if (i.id) {
      apiGet<IncidentTraceResponse>(`/incidents/${i.id}/transitions`)
        .then(setTrace)
        .catch(() => setTrace(null));
    }
  }, [i.id]);

  const details = [
    ['Domicilio', i.domicilio], ['Zona/Barrio', i.barrio], ['Teléfono', i.telefono], ['Obra social', i.obraSocial],
    ['Afiliado', i.afiliado], ['Plan', i.plan], ['Copago', i.copago], ['Estado', i.state],
    ['Motivo', i.title], ['Síntomas', i.note],
    ['Recurso necesario', i.recursoNecesario], ['Receptor', i.receptor], ['Despachador', i.despachador],
    ['Unidad', i.ambulance], ['Médico asignado', i.medicoAsignado],
    ['Hora recepción', i.horaRecepcion], ['Hora de despacho', i.horaDespacho],
    ['Hora de llegada', i.horaLlegada], ['Hora de finalización', i.horaFinalizacion],
    ['Tiempo de atención', i.tiempoAtencion],
  ];
  const assignedUnit = ambulances.find((a) => a.id === i.ambulance)?.name ?? i.ambulance;
  const etaMinutesFor = (ambulanceId: string): number | null => {
    const pos = unitPositions.find((p) => p.ambulanceId === Number(ambulanceId));
    if (pos && incidentLoc) {
      return computeEtaMin(haversineKm(pos.latitude, pos.longitude, incidentLoc.lat, incidentLoc.lng));
    }
    return null;
  };
  const getAmbulanceEta = (ambulanceId: string, fallback: string): string => {
    const eta = etaMinutesFor(ambulanceId);
    return eta != null ? `${eta} min` : fallback;
  };
  const assigning = i.state === 'Pendiente' || reassigning;
  const ambulanceOptions = ambulances
    .filter((a) => a.state !== 'Fuera de servicio')
    .map((a) => ({ amb: a, eta: etaMinutesFor(a.id) }))
    .sort((x, y) => (x.eta ?? Number.POSITIVE_INFINITY) - (y.eta ?? Number.POSITIVE_INFINITY) || x.amb.name.localeCompare(y.amb.name));
  const suggestedId = ambulanceOptions[0]?.amb.id ?? '';
  const [userPicked, setUserPicked] = useState(false);
  useEffect(() => {
    if (assigning && !userPicked && suggestedId && selectedAmbulanceId !== suggestedId) {
      onSelectAmbulance(suggestedId);
    }
  }, [assigning, userPicked, suggestedId, selectedAmbulanceId, onSelectAmbulance]);

  return <ModalBackdrop title={`Incidente ${i.nro}`} badge={i.category} description="Toda la info del caso arriba; abajo, el mapa y la asignación del móvil." onClose={onClose}>
    <div className="assignment-modal-grid">
      <div className="card panel assignment-list-panel"><div className="subtle-label">Paciente</div>
        <div className="assignment-box"><strong>{i.title}</strong><span>{i.sexo === 'F' ? 'Femenino' : 'Masculino'} · {i.edad} · <span className={`pill ${triagePillClass(i.triageColor)}`}>Triage {i.triageColor}</span></span></div>
        <div className="mini-table">{details.map(([label, value]) => <div key={label}>{label} <strong>{value}</strong></div>)}</div>
        <div className="subtle-label">Asignación</div>
        {closed ? <div className="assignment-box"><strong>Caso {i.state.toLowerCase()}</strong><span>La unidad {assignedUnit} ya no tiene este incidente en su cola.</span>{i.medicoAsignado && <span>Médico: {i.medicoAsignado}</span>}{i.tiempoAtencion && <span>Tiempo de atención: {i.tiempoAtencion}</span>}</div>
          : i.state === 'Pendiente' || reassigning ? <>
            <div className="ambulance-list">{ambulanceOptions.map(({ amb: ambulance }) => <button key={ambulance.id} className={selectedAmbulanceId === ambulance.id ? 'ambulance-option active' : 'ambulance-option'} onClick={() => { setUserPicked(true); onSelectAmbulance(ambulance.id); }}>
              <div className="ambulance-option-main"><strong>{ambulance.name}</strong><span>{ambulance.zone} · {ambulance.state} · ETA {getAmbulanceEta(ambulance.id, ambulance.eta)}</span></div>
              <div className="ambulance-option-side">{ambulance.id === suggestedId && <span className="pill blue">Sugerida</span>}{selectedAmbulanceId === ambulance.id && <span className="pill ok">Elegida</span>}</div>
            </button>)}</div>
            <div className="button-row assignment-actions"><button className="action primary" onClick={onConfirmAssignment}>Asignar elegida</button>{i.state !== 'Pendiente' && <button className="action" onClick={() => onReassigningChange(false)}>Cancelar cambio</button>}</div>
          </> : <>
            <div className="assignment-box"><strong>Móvil asignado: {assignedUnit}</strong><span>Estado {i.state}{etaMin != null && ` · ETA ${etaMin} min`}</span></div>
            <div className="button-row assignment-actions"><button className="action" onClick={() => onReassigningChange(true)}>Reasignar móvil</button>{i.state === 'Asignado' && <button className="action primary" onClick={onMarkEnRoute}>Marcar en camino</button>}{i.state === 'En camino' && <button className="action primary" onClick={() => onSetState('En domicilio')}>Marcar en domicilio</button>}{i.state === 'En domicilio' && <>{i.category !== 'Evento' && <button className="action primary" onClick={() => onSetState('En servicio')}>Marcar en servicio</button>}<button className="action danger" onClick={() => onSetState('Finalizado')}>Finalizar</button></>}{i.state === 'En servicio' && <button className="action danger" onClick={() => onSetState('Finalizado')}>Finalizar</button>}</div>
          </>}
        {trace && trace.transitions.length > 0 && <>
          <div className="subtle-label">Trazado de estados</div>
          <div className="trace-timeline">
            {trace.createdAt && <div className="trace-row trace-start">
              <span className="trace-time">{formatTime(trace.createdAt)}</span>
              <span className="trace-state">Creado · {stateLabel(trace.currentState === 'PENDIENTE' ? 'PENDIENTE' : trace.transitions[0]?.fromState)}</span>
              <span className="trace-duration">{formatDuration(trace.transitions[0]?.durationSeconds ?? null)}</span>
            </div>}
            {trace.transitions.map((t) => (
              <div className="trace-row" key={t.id}>
                <span className="trace-time">{formatTime(t.occurredAt)}</span>
                <span className="trace-state">{stateLabel(t.fromState)} → <strong>{stateLabel(t.toState)}</strong>{t.actor && <em> · {t.actor}</em>}</span>
                <span className="trace-duration">{formatDuration(t.durationSeconds)}</span>
              </div>
            ))}
            {!closed && <div className="trace-row trace-current">
              <span className="trace-time">Ahora</span>
              <span className="trace-state"><strong>{i.state}</strong> (en curso)</span>
              <span className="trace-duration">{formatDuration(trace.currentDurationSeconds)}</span>
            </div>}
          </div>
        </>}
        <div className="button-row assignment-actions"><button className="action" onClick={onClose}>Cerrar</button></div>
      </div>
      <div className="card panel assignment-map-panel"><div className="section-head"><div><div className="subtle-label">Mapa</div><h3>Ubicación y recorrido{etaMin != null && <span className="badge blue" style={{ marginLeft: 8 }}>ETA: {etaMin} min</span>}</h3></div><span className="badge blue">Tiempo real</span></div>
        <LiveMap
          ambulancePositions={unitPositions}
          incidentLat={incidentLoc?.lat}
          incidentLng={incidentLoc?.lng}
          incidentAddress={incidentLoc ? undefined : (i.domicilio ? `${i.domicilio}, ${i.barrio}, Buenos Aires, Argentina` : undefined)}
          selectedAmbulanceId={
            (i.state === 'Pendiente' || reassigning)
              ? Number(selectedAmbulanceId) || undefined
              : (i.ambulance && i.ambulance !== 'Sin asignar' ? Number(i.ambulance) : undefined)
          }
          onEtaChange={(min: number | null) => setEtaMin(min)}
        />
      </div>
    </div>
  </ModalBackdrop>;
}
