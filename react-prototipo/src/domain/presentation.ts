import type { Ambulance, OperatorIncident, TriageLevel } from './types';

// La prioridad visual procede del triage, no de la categoría del servicio.
export function triagePillClass(color: TriageLevel) {
  return color === 'Rojo fuerte' ? 'triage-rojo-fuerte' : color === 'Rojo suave' ? 'triage-rojo-suave' : color === 'Violeta' ? 'triage-violeta' : color === 'Amarillo' ? 'triage-amarillo' : color === 'Celeste' ? 'triage-celeste' : color === 'Negro' ? 'triage-negro' : 'triage-verde';
}
export function ambulanceStatusLabel(ambulance: Ambulance) {
  return ambulance.outOfServiceReason ?? ambulance.state;
}
export function ambulanceStatusClass(ambulance: Ambulance) {
  return ambulance.state === 'Disponible' ? 'ok' : ambulance.state === 'En camino' ? 'blue' : ambulance.state === 'Fuera de servicio' ? 'danger' : 'warn';
}
export function incidentStatusClass(state: OperatorIncident['state']) {
  return state === 'Pendiente' ? 'warn' : state === 'Asignado' ? 'blue' : state === 'Cancelado' ? 'danger' : 'ok';
}