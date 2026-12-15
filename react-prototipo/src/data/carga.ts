import type { LoadDraft, RecentCase, TriageLevel } from '../domain/types';

export const loadSteps = [
  { title: 'Paciente', help: 'autocompletado' }, { title: 'Cobertura', help: 'obra social' },
  { title: 'Ubicación', help: 'domicilio y mapa' }, { title: 'Caso', help: 'triage / traslado' },
  { title: 'Revisión', help: 'confirmar' },
];
export const initialLoadDraft = (): LoadDraft => ({
  query: '', selectedPatientId: null, fullName: '', dni: '', obraSocial: '', afiliado: '', plan: '',
  mode: 'Emergencia', triageLevel: 'Amarillo', triageNote: '',
  hospital: '', schedule: '', needsReturn: false, transportType: '', complejidad: '',
  address: '', crossStreet1: '', crossStreet2: '', neighborhood: '', zone: '', age: '', sex: '', lat: null, lng: null,
  copago: '0',
  eventType: '', eventStart: '', eventHours: '',
});
export const recentCasesSeed: RecentCase[] = [];
export const symptoms = [
  'Dolor de pecho', 'Disnea', 'Fiebre', 'Trauma', 'Desmayo', 'Hemorragia',
  'Paro cardíaco', 'ACVS', 'No respira', 'Convulsiones', 'Politraumatismo',
  'Herida arma blanca', 'Quemadura grave', 'Electrocución', 'Fractura',
  'Dolor abdominal', 'Vómitos', 'Reacción alérgica',
];
export const triageLegend: Record<TriageLevel, string> = {
  'Rojo fuerte': 'Inmediata: riesgo vital reversible con intervención rápida (politraumatismo, heridas graves)',
  'Rojo suave': 'Urgente grave: compromiso importante pero estable (dolor torácico, hemorragia, fractura)',
  'Violeta': 'ACVS: paro cardíaco / respiratorio — reanimación inmediata',
  'Amarillo': 'Urgente: grave, puede esperar mientras se atienden los rojos',
  'Celeste': 'Traslado programado: no es emergencia, requiere movilización',
  'Verde': 'Baja prioridad: lesiones o cuadros leves',
  'Negro': 'Fallecido / expectante: sin posibilidad razonable de supervivencia',
};