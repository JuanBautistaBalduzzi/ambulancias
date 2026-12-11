export const API_BASE = '/api';

import type { OperatorIncident, Ambulance, PatientRecord, GuardShift } from '../domain/types';
import type { Personnel } from '../types/personnel';

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!res.ok) throw new Error(`GET ${path} → HTTP ${res.status}`);
  return (await res.json()) as T;
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`POST ${path} → HTTP ${res.status}`);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function apiPut<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`PUT ${path} → HTTP ${res.status}`);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function apiDelete<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(`DELETE ${path} → HTTP ${res.status}`);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function apiUpload(path: string, file: Blob): Promise<void> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${API_BASE}${path}`, { method: 'POST', body: form });
  if (!res.ok) throw new Error(`POST ${path} → HTTP ${res.status}`);
}

export interface CrewSummary {
  choferName: string | null;
  medicoName: string | null;
  enfermeroName: string | null;
}

export interface IncidentResponse {
  id: number | null;
  nro: string;
  patientName: string;
  patientDni: string;
  triageLevel: string;
  category: string;
  mode: string;
  state: string;
  ambulanceId: number | null;
  address: string | null;
  age: string | null;
  sex: string | null;
  zone: string | null;
  neighborhood: string | null;
  title: string | null;
  note: string | null;
  obraSocial: string | null;
  afiliado: string | null;
  plan: string | null;
  copago: number | string;
  dispatcher: string | null;
  createdAt: string | null;
  assignedMedic?: string | null;
  assignedAt?: string | null;
  sentAt?: string | null;
  arrivedAt?: string | null;
  finalizedAt?: string | null;
  transportType: string | null;
  destinationHospital: string | null;
  needsReturn: boolean;
  latitude?: number | null;
  longitude?: number | null;
  eta?: string | null;
  queuePosition?: number | null;
  etaSource?: string | null;
  etaProvisional?: boolean;
}

export interface UnitPositionResponse {
  ambulanceId: number;
  unitCode: string;
  latitude: number;
  longitude: number;
  state: string;
  queueDepth: number;
  etaMinutes: number | null;
  stale: boolean;
}

export interface UnitResponse {
  id: number;
  unitCode: string;
  zone: string | null;
  eta: string | null;
  crew?: CrewSummary;
  personnelId?: number | null;
  personnelName?: string | null;
  state?: string;
  queueDepth?: number;
  activeIncidentId?: number | null;
}

export interface PersonnelResponse {
  id: number;
  fullName: string;
  dni: string;
  email: string;
  role: string;
  billingConcept: string;
  hasPhoto?: boolean;
  license?: string | null;
  createdAt?: string | null;
  photoAuthorized?: boolean;
}

export const STATE_MAP: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  ASIGNADO: 'Asignado',
  EN_CAMINO: 'En camino',
  EN_DOMICILIO: 'En domicilio',
  EN_SERVICIO: 'En servicio',
  FINALIZADO: 'Finalizado',
  CANCELADO: 'Cancelado',
};

const TRIAGE_MAP: Record<string, string> = {
  ROJO_FUERTE: 'Rojo fuerte',
  ROJO_SUAVE: 'Rojo suave',
  VIOLETA: 'Violeta',
  AMARILLO: 'Amarillo',
  CELESTE: 'Celeste',
  VERDE: 'Verde',
  NEGRO: 'Negro',
};

const CATEGORY_MAP: Record<string, string> = {
  EMERGENCIA: 'Emergencia',
  TRASLADO: 'Traslado',
  PROGRAMADO: 'Programado',
};

export const STATE_TO_API: Record<string, string> = Object.fromEntries(
  Object.entries(STATE_MAP).map(([api, front]) => [front, api]),
);

function formatAtencionDuration(start: string, end: string): string {
  const seconds = Math.floor((new Date(end).getTime() - new Date(start).getTime()) / 1000);
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m < 60) return s > 0 ? `${m}m ${s}s` : `${m}m`;
  const h = Math.floor(m / 60);
  const remM = m % 60;
  return remM > 0 ? `${h}h ${remM}m` : `${h}h`;
}

export function mapIncident(r: IncidentResponse): OperatorIncident {
  const time = r.createdAt ? new Date(r.createdAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '';
  return {
    id: String(r.id ?? ''),
    nro: r.nro,
    patient: r.patientName,
    title: r.title ?? '',
    domicilio: r.address ?? '',
    edad: r.age ?? '',
    barrio: r.neighborhood ?? '',
    zone: r.zone ?? '',
    category: (CATEGORY_MAP[r.category] ?? r.category) as OperatorIncident['category'],
    delay: r.createdAt ? Math.floor((Date.now() - new Date(r.createdAt).getTime()) / 60000) : 0,
    ambulance: r.ambulanceId ? String(r.ambulanceId) : 'Sin asignar',
    eta: r.eta ?? '',
    state: (STATE_MAP[r.state] ?? 'Pendiente') as OperatorIncident['state'],
    note: r.note ?? '',
    sexo: (r.sex === 'F' ? 'F' : 'M') as OperatorIncident['sexo'],
    triageColor: (TRIAGE_MAP[r.triageLevel] ?? 'Verde') as OperatorIncident['triageColor'],
    obraSocial: r.obraSocial ?? '',
    afiliado: r.afiliado ?? '',
    plan: r.plan ?? '',
    copago: String(r.copago ?? 0),
    telefono: '',
    receptor: '',
    despachador: r.dispatcher ?? '',
    horaEnvio: r.assignedAt ? new Date(r.assignedAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '',
    horaRecepcion: r.createdAt ? new Date(r.createdAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '',
    horaDespacho: r.sentAt ? new Date(r.sentAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : (r.assignedAt ? new Date(r.assignedAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : ''),
    horaLlegada: r.arrivedAt ? new Date(r.arrivedAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '',
    horaFinalizacion: r.finalizedAt ? new Date(r.finalizedAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '',
    medicoAsignado: r.assignedMedic ?? '',
    tiempoAtencion: r.arrivedAt && r.finalizedAt ? formatAtencionDuration(r.arrivedAt, r.finalizedAt) : '',
    recursoNecesario: '',
    transportType: (TRANSPORT_TYPE_MAP[r.transportType ?? ''] ?? '') as OperatorIncident['transportType'],
    destinationHospital: r.destinationHospital ?? '',
    needsReturn: r.needsReturn ?? false,
    lat: r.latitude ?? null,
    lng: r.longitude ?? null,
  };
}

export function mapUnit(r: UnitResponse): Ambulance {
  const crewParts: string[] = [];
  if (r.crew) {
    if (r.crew.choferName) crewParts.push(`Ch: ${r.crew.choferName}`);
    if (r.crew.medicoName) crewParts.push(`Méd: ${r.crew.medicoName}`);
    if (r.crew.enfermeroName) crewParts.push(`Enf: ${r.crew.enfermeroName}`);
  }
  const AMBULANCE_STATE_MAP: Record<string, Ambulance['state']> = {
    DISPONIBLE: 'Disponible', EN_SERVICIO: 'En servicio', EN_CAMINO: 'En camino',
    RESERVADA: 'Reservada', FUERA_DE_SERVICIO: 'Fuera de servicio',
  };
  return {
    id: String(r.id),
    name: r.unitCode,
    zone: r.zone ?? 'Centro',
    state: AMBULANCE_STATE_MAP[r.state ?? 'DISPONIBLE'] ?? 'Disponible',
    eta: r.eta ?? '10m',
    crew: crewParts.join(' · ') || (r.personnelName ?? ''),
  };
}

const ROLE_MAP: Record<string, string> = {
  MEDICO: 'medico', ENFERMERO: 'enfermero', TECNICO: 'tecnico', CONDUCTOR: 'conductor', CAMILLERO: 'camillero',
};

export function mapPersonnel(r: PersonnelResponse): Personnel {
  const [firstName, ...rest] = r.fullName.split(' ');
  return {
    id: String(r.id),
    firstName: firstName ?? r.fullName,
    lastName: rest.join(' '),
    email: r.email,
    dni: r.dni,
    role: (ROLE_MAP[r.role] ?? r.role.toLowerCase()) as Personnel['role'],
    license: r.license ?? '',
    photo: { dataUrl: r.hasPhoto ? `${API_BASE}/personnel/${r.id}/photo` : '', width: 480, height: 480, fileName: r.hasPhoto ? `personnel-${r.id}.jpg` : 'placeholder.jpg' },
    photoAuthorized: r.photoAuthorized ?? false,
    billingConcept: r.billingConcept,
    createdAt: r.createdAt ?? new Date().toISOString(),
  };
}
export interface PatientSearchResponse {
  id: number;
  fullName: string;
  dni: string;
  obraSocial: string | null;
  afiliado: string | null;
  plan: string | null;
  defaultHospital?: string | null;
  defaultMode?: string | null;
}

export interface GuardShiftResponse {
  id: number | null;
  ambulanceId: number | null;
  unitCode: string;
  personnelId: number | null;
  personnelName: string;
  startTime: string;
  endTime: string | null;
  shiftDate: string | null;
  endDate: string | null;
}

export interface CatalogAmbulance { id: number; unitCode: string; zone: string | null; state: string; disabled: boolean }
export interface CatalogPersonnel { id: number; fullName: string; dni: string; role: string }
export interface GuardShiftCatalogResponse { ambulances: CatalogAmbulance[]; personnel: CatalogPersonnel[] }

const TRIAGE_TO_API: Record<string, string> = {
  'Rojo fuerte': 'ROJO_FUERTE', 'Rojo suave': 'ROJO_SUAVE', 'Violeta': 'VIOLETA',
  'Amarillo': 'AMARILLO', 'Celeste': 'CELESTE', 'Verde': 'VERDE', 'Negro': 'NEGRO',
};
const MODE_TO_API: Record<string, string> = {
  Emergencia: 'EMERGENCIA', Traslado: 'TRASLADO',
};
const TRANSPORT_TYPE_MAP: Record<string, string> = {
  CAMILLA: 'Camilla', SENTADO: 'Sentado', SILLA_DE_RUEDAS: 'Silla de ruedas',
};
const TRANSPORT_TYPE_TO_API: Record<string, string> = {
  'Camilla': 'CAMILLA', 'Sentado': 'SENTADO', 'Silla de ruedas': 'SILLA_DE_RUEDAS',
};
const COMPLEJIDAD_TO_API: Record<string, string> = {
  'Común sin médico': 'COMUN_SIN_MEDICO',
  'Común con médico': 'COMUN_CON_MEDICO',
  'UTIM': 'UTIM',
  'UTIM respirado': 'UTIM_RESPIRADO',
  'Común pediátrica': 'COMUN_PEDIATRICA',
  'UTIM pediátrica': 'UTIM_PEDIATRICA',
  'Común neonatal': 'COMUN_NEONATAL',
  'UTIM neonatal': 'UTIM_NEONATAL',
};

export function mapPatient(r: PatientSearchResponse): PatientRecord {
  return {
    id: String(r.id),
    fullName: r.fullName,
    dni: r.dni,
    obraSocial: r.obraSocial ?? '',
    afiliado: r.afiliado ?? '',
    plan: r.plan ?? '',
    defaultHospital: r.defaultHospital ?? '',
    defaultMode: (r.defaultMode === 'TRASLADO' ? 'Traslado' : 'Emergencia'),
  };
}

export function mapGuardShift(r: GuardShiftResponse): GuardShift {
  return {
    id: String(r.id ?? ''),
    ambulanceId: r.unitCode,
    crewMember: r.personnelName,
    startTime: r.startTime,
    endTime: r.endTime ?? undefined,
    shiftDate: r.shiftDate ?? undefined,
    endDate: r.endDate ?? undefined,
    ambulanceIdNumeric: r.ambulanceId ?? undefined,
    personnelIdNumeric: r.personnelId ?? undefined,
  };
}

export function triageToApi(level: string): string {
  return TRIAGE_TO_API[level] ?? 'VERDE';
}

export function modeToApi(mode: string): string {
  return MODE_TO_API[mode] ?? 'EMERGENCIA';
}
export function transportTypeToApi(type: string): string | null {
  return TRANSPORT_TYPE_TO_API[type] ?? null;
}
export function complejidadToApi(type: string): string | null {
  return COMPLEJIDAD_TO_API[type] ?? null;
}
export interface TriageSuggestionResponse {
  level: string;
  label: string;
  color: string;
  reason: string;
}

export interface TriageMetricResponse {
  color: string;
  cases: number;
  arrival: number;
  attention: number;
}

export interface AmbulanceMetricResponse {
  ambulanceId: number;
  unitCode: string;
  caseCount: number;
  averageArrival: number;
  averageAttention: number;
  utilization: number;
  recategorized: number;
}

export interface MetricsResponse {
  averageArrival: number;
  averageAttention: number;
  totalCases: number;
  recategorizedCases: number;
  slaCompliance: number;
  fleetUtilization: number;
  triageDistribution: TriageMetricResponse[];
  casesTimeline: number[];
  timelineLabels: string[];
  ambulanceMetrics: AmbulanceMetricResponse[];
  totalCopago: number;
  averageCopago: number;
  windowStart: string;
  windowEnd: string;
}

export interface TriageQuestionnaireRequest {
  breathing: boolean;
  hasPulse?: boolean;
  respRate?: number;
  capillaryRefill?: number;
  weakPulse?: boolean;
  followsCommands?: boolean;
  canWalk?: boolean;
}
export interface TransitionHistoryResponse {
  id: number | null;
  fromState: string | null;
  toState: string;
  actor: string | null;
  note: string | null;
  occurredAt: string;
  durationSeconds: number | null;
}

export interface IncidentTraceResponse {
  incidentId: number | null;
  nro: string;
  currentState: string;
  createdAt: string | null;
  transitions: TransitionHistoryResponse[];
  currentDurationSeconds: number | null;
}