import { useCallback, useEffect, useState } from 'react';
import { ambulanceSeed, initialAmbulanceQueues, mockOperatorIncidents } from '../data/dispatch';
import type { Ambulance, AmbulanceDraft, GuardShift, IncidentSortColumn, OperationalState, OperatorIncident, OperatorTab, OutOfServiceReason } from '../domain/types';
import { useFetch } from './useFetch';
import { apiPost, mapIncident, mapUnit, STATE_TO_API, type IncidentResponse, type UnitResponse } from '../api/client';

export function useDispatch() {
  const operatorTabState = useState<OperatorTab>('incidentes');
  const [operatorTab, setOperatorTab] = operatorTabState;
  const [operatorIncidents, setOperatorIncidents] = useState<OperatorIncident[]>(mockOperatorIncidents);
  const [ambulances, setAmbulances] = useState<Ambulance[]>(ambulanceSeed);
  const [ambulanceQueues, setAmbulanceQueues] = useState(initialAmbulanceQueues);
  const [selectedResourceId, setSelectedResourceId] = useState(ambulanceSeed[0]?.id ?? '');
  const [draggedQueueIncidentId, setDraggedQueueIncidentId] = useState<string | null>(null);
  const [queueDropTargetId, setQueueDropTargetId] = useState<string | null>(null);
  const [operatorFilters, setOperatorFilters] = useState({ zone: 'Todas', category: 'Todas', maxDelay: 'Todos', triage: 'Todos' });
  const [incidentSearch, setIncidentSearch] = useState('');
  const [incidentSort, setIncidentSort] = useState<{ column: IncidentSortColumn; direction: 'asc' | 'desc' }>({ column: 'nro', direction: 'asc' });
  const [ambulanceStatusFilter, setAmbulanceStatusFilter] = useState('Todos');
  const [ambulancePanelOpen, setAmbulancePanelOpen] = useState(true);
  const [ambulanceMenuId, setAmbulanceMenuId] = useState<string | null>(null);
  const [incidentMenuId, setIncidentMenuId] = useState<string | null>(null);
  const [caseModalId, setCaseModalId] = useState<string | null>(null);
  const [selectedAmbulanceId, setSelectedAmbulanceId] = useState(ambulanceSeed[0]?.id ?? '');
  const [reassigning, setReassigning] = useState(false);
  const [expandedIncidentId, setExpandedIncidentId] = useState<string | null>(null);
  const [draggedAmbulanceId, setDraggedAmbulanceId] = useState<string | null>(null);
  const [dragOverIncidentId, setDragOverIncidentId] = useState<string | null>(null);

  const incidentsFetch = useFetch<OperatorIncident[], IncidentResponse[]>(
    '/api/incidents',
    (raw) => raw.map(mapIncident),
  );
  const unitsFetch = useFetch<Ambulance[], UnitResponse[]>(
    '/api/dispatch/units/on-duty',
    (raw) => raw.map(mapUnit),
  );

  useEffect(() => {
    if (incidentsFetch.data) setOperatorIncidents(incidentsFetch.data);
  }, [incidentsFetch.data]);
  useEffect(() => {
    if (unitsFetch.data) {
      setAmbulances(unitsFetch.data);
      setAmbulanceQueues((current) => {
        const next = { ...current };
        unitsFetch.data!.forEach((unit) => { if (!(unit.id in next)) next[unit.id] = []; });
        return next;
      });
    }
  }, [unitsFetch.data]);

  const filteredIncidents = operatorIncidents.filter((incident) => {
    if (operatorFilters.zone !== 'Todas' && incident.zone !== operatorFilters.zone) return false;
    if (operatorFilters.category !== 'Todas' && incident.category !== operatorFilters.category) return false;
    if (operatorFilters.maxDelay !== 'Todos' && incident.delay > Number(operatorFilters.maxDelay)) return false;
    if (operatorFilters.triage !== 'Todos' && incident.triageColor !== operatorFilters.triage) return false;
    const haystack = [incident.nro, incident.patient, incident.title, incident.domicilio, incident.edad, incident.barrio, incident.zone, incident.category, incident.ambulance, incident.state, incident.obraSocial, incident.afiliado].join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return haystack.includes(incidentSearch.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
  }).sort((left, right) => {
    const { column, direction } = incidentSort;
    const factor = direction === 'asc' ? 1 : -1;
    const a = left[column]; const b = right[column];
    return (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'es')) * factor;
  });
  const toggleIncidentSort = (column: IncidentSortColumn) => setIncidentSort((current) => ({ column, direction: current.column === column && current.direction === 'asc' ? 'desc' : 'asc' }));
  const filteredAmbulances = ambulances.filter((ambulance) => ambulanceStatusFilter === 'Todos' || ambulance.state === ambulanceStatusFilter);
  const selectedResource = ambulances.find((ambulance) => ambulance.id === selectedResourceId) ?? null;
  const selectedResourceQueue = (ambulanceQueues[selectedResourceId] ?? []).map((id) => operatorIncidents.find((incident) => incident.id === id)).filter((incident): incident is OperatorIncident => Boolean(incident));

  const moveIncidentToQueue = (incidentId: string, ambulanceId: string) => {
    setAmbulanceQueues((current) => {
      const next = Object.fromEntries(Object.entries(current).map(([id, queue]) => [id, queue.filter((queuedId) => queuedId !== incidentId)]));
      next[ambulanceId] = [...(next[ambulanceId] ?? []), incidentId];
      return next;
    });
  };
  const setIncidentState = (incidentId: string, state: OperatorIncident['state']) => {
    if (state === 'Finalizado' || state === 'Cancelado') {
      setAmbulanceQueues((current) => Object.fromEntries(Object.entries(current).map(([id, queue]) => [id, queue.filter((queuedId) => queuedId !== incidentId)])));
    }
    if (state === 'Asignado' || state === 'En camino') {
      const incident = operatorIncidents.find((item) => item.id === incidentId);
      if (incident?.ambulance && incident.ambulance !== 'Sin asignar') moveIncidentToQueue(incidentId, incident.ambulance);
    }
    setOperatorIncidents((current) => current.map((incident) => incident.id === incidentId ? { ...incident, state } : incident));
    setIncidentMenuId(null);
    const apiState = STATE_TO_API[state];
    if (apiState) apiPost(`/incidents/${incidentId}/transitions`, { target: apiState, actor: 'OPERADOR' }).then(() => incidentsFetch.refetch()).catch(() => {});
  };
  const reorderQueue = (ambulanceId: string, incidentId: string, targetIncidentId: string) => {
    if (incidentId === targetIncidentId) return;
    setAmbulanceQueues((current) => {
      const queue = [...(current[ambulanceId] ?? [])];
      const fromIndex = queue.indexOf(incidentId);
      if (fromIndex < 0 || !queue.includes(targetIncidentId)) return current;
      queue.splice(fromIndex, 1);
      queue.splice(queue.indexOf(targetIncidentId), 0, incidentId);
      return { ...current, [ambulanceId]: queue };
    });
  };
  const setOutOfService = (id: string, reason: OutOfServiceReason) => setAmbulances((current) => current.map((ambulance) => ambulance.id === id ? { ...ambulance, state: 'Fuera de servicio', outOfServiceReason: reason } : ambulance));
  const returnToGuard = (id: string) => setAmbulances((current) => current.map((ambulance) => ambulance.id === id ? { ...ambulance, state: 'Disponible', outOfServiceReason: undefined } : ambulance));
  const setOperationalState = (id: string, state: OperationalState) => {
    setAmbulances((current) => current.map((ambulance) => ambulance.id === id ? { ...ambulance, state, outOfServiceReason: undefined } : ambulance));
    setAmbulanceMenuId(null);
  };
  const setUnavailableState = (id: string, reason: OutOfServiceReason) => { setOutOfService(id, reason); setAmbulanceMenuId(null); };
  const caseModalIncident = operatorIncidents.find((incident) => incident.id === caseModalId) ?? null;
  const openCaseModal = (incident: OperatorIncident) => {
    setCaseModalId(incident.id);
    setSelectedAmbulanceId(incident.ambulance && incident.ambulance !== 'Sin asignar' ? incident.ambulance : ambulances[0]?.id || '');
    setReassigning(incident.state === 'Pendiente');
  };
  const closeCaseModal = useCallback(() => { setCaseModalId(null); setReassigning(false); }, []);
  const toggleRowExpand = (id: string) => setExpandedIncidentId((current) => current === id ? null : id);
  const assignAmbulanceToIncident = (incidentId: string, ambulanceId: string) => {
    moveIncidentToQueue(incidentId, ambulanceId);
    setOperatorIncidents((current) => current.map((incident) => incident.id === incidentId ? { ...incident, ambulance: ambulanceId, state: 'Asignado' } : incident));
    apiPost(`/incidents/${incidentId}/assign`, { ambulanceId: Number(ambulanceId), actor: 'OPERADOR' })
      .then(() => incidentsFetch.refetch())
      .catch((err) => {
        setOperatorIncidents((current) => current.map((incident) => incident.id === incidentId ? { ...incident, ambulance: 'Sin asignar', state: 'Pendiente' } : incident));
        const msg = err instanceof Error && err.message.includes('guardia') ? 'La unidad no tiene guardia activa hoy' : 'Error al asignar la unidad';
        alert(msg);
      });
  };
  const confirmAssignment = () => {
    if (!caseModalIncident) return;
    assignAmbulanceToIncident(caseModalIncident.id, selectedAmbulanceId);
    setReassigning(false);
  };
  const markEnRoute = () => {
    if (!caseModalIncident) return;
    setIncidentState(caseModalIncident.id, 'En camino');
  };
  const addAmbulance = (draft: AmbulanceDraft) => {
    const id = draft.id.trim().toUpperCase();
    if (!id || ambulances.some((ambulance) => ambulance.id === id)) return false;
    setAmbulances((current) => [...current, { ...draft, id, name: id, state: 'Disponible' }]);
    setAmbulanceQueues((current) => ({ ...current, [id]: [] }));
    return true;
  };
  const applyGuard = (shifts: GuardShift[]) => {
    setAmbulances((current) => {
      const next = [...current];
      shifts.forEach((shift) => {
        const index = next.findIndex((ambulance) => ambulance.id === shift.ambulanceId);
        if (index >= 0) next[index] = { ...next[index], state: 'Disponible', crew: shift.crewMember, outOfServiceReason: undefined };
        else next.push({ id: shift.ambulanceId, name: shift.ambulanceId, zone: 'Centro', state: 'Disponible', eta: '10m', crew: shift.crewMember });
      });
      return next;
    });
    setAmbulanceQueues((current) => ({ ...current, ...Object.fromEntries(shifts.map((shift) => [shift.ambulanceId, current[shift.ambulanceId] ?? []])) }));
  };

  return {
    operatorTab, setOperatorTab, ambulances, ambulanceQueues, selectedResourceId, setSelectedResourceId,
    draggedQueueIncidentId, setDraggedQueueIncidentId, queueDropTargetId, setQueueDropTargetId,
    operatorFilters, setOperatorFilters, incidentSearch, setIncidentSearch, incidentSort, toggleIncidentSort,
    ambulanceStatusFilter, setAmbulanceStatusFilter, ambulancePanelOpen, setAmbulancePanelOpen,
    ambulanceMenuId, setAmbulanceMenuId, incidentMenuId, setIncidentMenuId,
    selectedAmbulanceId, setSelectedAmbulanceId, reassigning, setReassigning, expandedIncidentId,
    draggedAmbulanceId, setDraggedAmbulanceId, dragOverIncidentId, setDragOverIncidentId,
    filteredIncidents, filteredAmbulances, selectedResource, selectedResourceQueue, setIncidentState,
    reorderQueue, setOutOfService, returnToGuard, setOperationalState, setUnavailableState,
    caseModalIncident, openCaseModal, closeCaseModal, toggleRowExpand, confirmAssignment,
    markEnRoute, assignAmbulanceToIncident, addAmbulance, applyGuard,
    refetchIncidents: incidentsFetch.refetch,
    refetchUnits: unitsFetch.refetch,
  };
}
export type DispatchModel = ReturnType<typeof useDispatch>;