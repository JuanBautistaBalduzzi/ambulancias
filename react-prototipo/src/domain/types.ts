export type Theme = 'light' | 'dark';
export type LoadStep = 1 | 2 | 3 | 4 | 5;
export type LoadTab = 'casos' | 'guardia' | 'recursos';
export type ServiceMode = 'Emergencia' | 'Traslado' | 'Evento';
export type TransportType = 'Camilla' | 'Sentado' | 'Silla de ruedas';
export type Complejidad = 'Común sin médico' | 'Común con médico' | 'UTIM' | 'UTIM respirado' | 'Común pediátrica' | 'UTIM pediátrica' | 'Común neonatal' | 'UTIM neonatal';
export type TriageLevel = 'Rojo fuerte' | 'Rojo suave' | 'Violeta' | 'Amarillo' | 'Celeste' | 'Verde' | 'Negro';
export type OperatorTab = 'incidentes' | 'monitoreo' | 'recursos';
export type MetricsTab = 'operacion' | 'ambulancias';
export type MetricsPeriod = '15m' | '30m' | '1h' | '6h' | '12h' | '1d' | '3d' | 'custom';
export type BillingTab = 'generacion' | 'historicos' | 'catalogo';

export interface RecentCase {
  id: string; time: string; patient: string; dni: string; obraSocial: string;
  afiliado: string; plan: string; mode: ServiceMode; detail: string; status: string;
}
export interface PatientRecord {
  id: string; fullName: string; dni: string; obraSocial: string; afiliado: string;
  plan: string; defaultHospital: string; defaultMode: ServiceMode;
}
export interface LoadDraft {
  query: string; selectedPatientId: string | null; fullName: string; dni: string;
  obraSocial: string; afiliado: string; plan: string; mode: ServiceMode;
  triageLevel: TriageLevel; triageNote: string; hospital: string; schedule: string;
  needsReturn: boolean; transportType: TransportType | ''; complejidad: Complejidad | ''; address: string; crossStreet1: string; crossStreet2: string;
  neighborhood: string; zone: string; age: string; sex: string; lat: number | null; lng: number | null;
  copago: string;
  eventType: string; eventStart: string; eventHours: string;
}
export interface OperatorIncident {
  id: string; nro: string; patient: string; dni: string; title: string; domicilio: string;
  edad: string; barrio: string; zone: string;
  category: 'Emergencia' | 'Traslado' | 'Programado' | 'Evento';
  delay: number; ambulance: string; eta: string;
  state: 'Pendiente' | 'Asignado' | 'En camino' | 'En domicilio' | 'En servicio' | 'Finalizado' | 'Cancelado';
  note: string; sexo: 'F' | 'M'; triageColor: TriageLevel; obraSocial: string;
  afiliado: string; plan: string; copago: string; telefono: string; receptor: string;
  despachador: string; horaEnvio: string; horaRecepcion: string; recursoNecesario: string;
  horaDespacho: string; horaLlegada: string; horaFinalizacion: string; medicoAsignado: string; tiempoAtencion: string;
  transportType: TransportType | ''; destinationHospital: string; needsReturn: boolean;
  lat: number | null; lng: number | null;
}
export type IncidentSortColumn = 'category' | 'nro' | 'domicilio' | 'title' | 'edad' | 'barrio' | 'ambulance' | 'delay' | 'state';
export type AmbulanceState = 'Disponible' | 'En servicio' | 'En camino' | 'Reservada' | 'Fuera de servicio';
export type OperationalState = Extract<AmbulanceState, 'Disponible' | 'En camino' | 'En servicio'>;
export type OutOfServiceReason = 'Internación' | 'Cargando nafta' | 'Incidente';
export interface Ambulance {
  id: string; name: string; zone: string; state: AmbulanceState; eta: string;
  crew: string; outOfServiceReason?: OutOfServiceReason;
}
export interface AmbulanceCrewMember {
  id: string; name: string; document: string; license: string; phone: string;
  state: 'Activo' | 'Inactivo';
}
export interface GuardShift { id: string; ambulanceId: string; crewMember: string; startTime: string; endTime?: string; shiftDate?: string; endDate?: string; crewDni?: string; crewRole?: string; ambulanceIdNumeric?: number; personnelIdNumeric?: number }
export interface InvoiceRecord {
  id: string; period: string; provider: string; services: number; total: string; state: string;
}
export type LiquidationRecord = Omit<InvoiceRecord, 'services'>;
export interface CatalogRow { id: string; type: string; provider: string; concept: string; price: string }
export interface TriageMetric { color: string; className: string; cases: number; arrival: number; attention: number }
export type AmbulanceDraft = Pick<Ambulance, 'id' | 'zone' | 'eta' | 'crew'>;
export type CatalogDraft = Omit<CatalogRow, 'id'>;