import type { Ambulance, AmbulanceState, IncidentSortColumn, OperatorIncident } from '../domain/types';

export const operatorSeed: OperatorIncident[] = [
  { id: 'INC-1001', nro: '001363', dni: '', patient: 'Antonella Cacharo', title: 'Dificultad para respirar', domicilio: 'Olavarria 579 * 5 D', edad: '89A', barrio: 'Capital Federal', zone: 'Norte', category: 'Emergencia', delay: 8, ambulance: 'A-14', eta: '8m', state: 'Pendiente', note: 'Paciente estable, dolor súbito', sexo: 'F', triageColor: 'Amarillo', obraSocial: 'PAMI', afiliado: '140184633708/16', plan: '61009 - Hospital', copago: '0', telefono: '1557010041', receptor: '**PAMI', despachador: 'MMARTINEZ', horaEnvio: '14:08', horaRecepcion: '14:23', horaDespacho: '', horaLlegada: '', horaFinalizacion: '', medicoAsignado: '', tiempoAtencion: '', recursoNecesario: 'Complejidad media', transportType: '', destinationHospital: '', needsReturn: false, lat: null, lng: null },
  { id: 'INC-1002', nro: '001364', dni: '', patient: 'Elena Ramos', title: 'Confusion / obnubilacion', domicilio: 'Yatay 120 * 10 B', edad: '92A', barrio: 'Capital Federal', zone: 'Centro', category: 'Traslado', delay: 11, ambulance: 'A-14', eta: '11m', state: 'Asignado', note: 'Derivación programada', sexo: 'F', triageColor: 'Amarillo', obraSocial: 'OSDE', afiliado: 'A-229441', plan: 'Plan Oro', copago: '0', telefono: '1145223310', receptor: 'OSDE', despachador: 'RGOMEZ', horaEnvio: '09:12', horaRecepcion: '09:20', horaDespacho: '', horaLlegada: '', horaFinalizacion: '', medicoAsignado: '', tiempoAtencion: '', recursoNecesario: 'Soporte basico', transportType: 'Camilla', destinationHospital: 'Hospital Alemán', needsReturn: false, lat: null, lng: null },
  { id: 'INC-1003', nro: '001348', dni: '', patient: 'Roberto Díaz', title: 'Dolor abdominal', domicilio: 'Caracas 4604 * Casa', edad: '84A', barrio: 'Capital - Villa Pueyrredon', zone: 'Sur', category: 'Emergencia', delay: 15, ambulance: 'C-11', eta: '15m', state: 'En camino', note: 'Oxígeno en curso', sexo: 'M', triageColor: 'Amarillo', obraSocial: 'Swiss Medical', afiliado: 'SM-884120', plan: 'Integral Plus', copago: '2400', telefono: '1133456781', receptor: 'SWISS', despachador: 'LPAEZ', horaEnvio: '10:41', horaRecepcion: '10:52', horaDespacho: '', horaLlegada: '', horaFinalizacion: '', medicoAsignado: '', tiempoAtencion: '', recursoNecesario: 'Complejidad media', transportType: '', destinationHospital: '', needsReturn: false, lat: null, lng: null },
  { id: 'INC-1004', nro: '001369', dni: '', patient: 'Marta Sosa', title: 'Sintomas respiratorios', domicilio: 'Calle 841 2441 * Fondo', edad: '80A', barrio: 'San Francisco Solano', zone: 'Oeste', category: 'Emergencia', delay: 24, ambulance: 'A-14', eta: '24m', state: 'Pendiente', note: 'Control y traslado', sexo: 'M', triageColor: 'Amarillo', obraSocial: 'Medicus', afiliado: 'MD-119802', plan: 'Gold', copago: '0', telefono: '1167890231', receptor: 'MEDICUS', despachador: 'FSANCHEZ', horaEnvio: '11:03', horaRecepcion: '11:19', horaDespacho: '', horaLlegada: '', horaFinalizacion: '', medicoAsignado: '', tiempoAtencion: '', recursoNecesario: 'Soporte basico', transportType: '', destinationHospital: '', needsReturn: false, lat: null, lng: null },
  { id: 'INC-1005', nro: '001358', dni: '', patient: 'Laura Méndez', title: 'Sondas y cateteres', domicilio: 'Guayra 2207 * CS', edad: '68A', barrio: 'Capital - Nuñez', zone: 'Norte', category: 'Programado', delay: 19, ambulance: 'E-02', eta: '19m', state: 'Asignado', note: 'Retiro de paciente', sexo: 'F', triageColor: 'Verde', obraSocial: 'Galeno', afiliado: 'GL-007812', plan: 'Plus', copago: '0', telefono: '1122334455', receptor: 'GALENO', despachador: 'JTORRES', horaEnvio: '08:50', horaRecepcion: '08:59', horaDespacho: '', horaLlegada: '', horaFinalizacion: '', medicoAsignado: '', tiempoAtencion: '', recursoNecesario: 'Traslado programado', transportType: 'Sentado', destinationHospital: 'Hospital Italiano', needsReturn: true, lat: null, lng: null },
];
export const ambulanceSeed: Ambulance[] = [
  { id: 'A-14', name: 'A-14', zone: 'Norte', state: 'Disponible', eta: '8m', crew: '2x EMT' },
  { id: 'B-03', name: 'B-03', zone: 'Centro', state: 'En servicio', eta: '11m', crew: '1x médico + 1x EMT' },
  { id: 'C-11', name: 'C-11', zone: 'Sur', state: 'En camino', eta: '15m', crew: '2x EMT' },
  { id: 'D-08', name: 'D-08', zone: 'Oeste', state: 'Disponible', eta: '24m', crew: '1x médico + 1x EMT' },
  { id: 'E-02', name: 'E-02', zone: 'Norte', state: 'Reservada', eta: '19m', crew: '2x EMT' },
  ...Array.from({ length: 20 }, (_, index): Ambulance => {
    const zones = ['Norte', 'Centro', 'Sur', 'Oeste'];
    const states: AmbulanceState[] = ['Disponible', 'En servicio', 'En camino', 'Reservada'];
    const id = `M-${String(index + 6).padStart(2, '0')}`;
    return { id, name: id, zone: zones[index % zones.length], state: states[index % states.length], eta: `${6 + (index * 3) % 25}m`, crew: index % 2 === 0 ? '2x EMT' : '1x médico + 1x EMT' };
  }),
];
export const mockOperatorIncidents: OperatorIncident[] = [
  ...operatorSeed,
  ...Array.from({ length: 20 }, (_, index): OperatorIncident => {
    const patients = ['Valentina Ríos', 'Héctor Molina', 'Camila Acosta', 'Raúl Benítez', 'Julieta Navarro', 'Esteban Silva', 'Mónica Ferreyra', 'Federico Cabrera', 'Paula Giménez', 'Ricardo Medina', 'Florencia Arias', 'Oscar Peralta', 'Daniela Suárez', 'Gustavo Romero', 'Natalia Campos', 'Miguel Ortiz', 'Verónica Luna', 'Sergio Castro', 'Mariana Costa', 'Eduardo Herrera'];
    const titles = ['Dolor torácico', 'Caída en domicilio', 'Dificultad respiratoria', 'Control clínico', 'Traumatismo leve', 'Traslado a centro médico', 'Fiebre persistente', 'Descompensación'];
    const zones = ['Norte', 'Centro', 'Sur', 'Oeste'];
    const categories: OperatorIncident['category'][] = ['Emergencia', 'Traslado', 'Programado'];
    const triageColors: OperatorIncident['triageColor'][] = ['Rojo fuerte', 'Rojo suave', 'Violeta', 'Amarillo', 'Celeste', 'Verde', 'Negro'];
    const states: OperatorIncident['state'][] = ['Pendiente', 'Asignado', 'En camino'];
    const providers = ['PAMI', 'OSDE', 'Medicus', 'Galeno', 'Swiss Medical'];
    const neighborhoods = ['Palermo', 'Caballito', 'Flores', 'Belgrano', 'Almagro', 'Villa Devoto'];
    const streets = ['Rivadavia', 'Santa Fe', 'Corrientes', 'San Martín', 'Belgrano', 'Mitre'];
    const category = categories[index % categories.length];
    const provider = providers[index % providers.length];
    const ambulance = ambulanceSeed[index + 5];
    const minute = String((index * 7) % 60).padStart(2, '0');
    const hour = String(8 + (index % 12)).padStart(2, '0');
    return {
      ...operatorSeed[index % operatorSeed.length], id: `INC-${1006 + index}`, nro: String(1370 + index).padStart(6, '0'),
      patient: patients[index], title: titles[index % titles.length], domicilio: `${streets[index % streets.length]} ${320 + index * 17}`,
      edad: `${24 + (index * 7) % 70}A`, barrio: neighborhoods[index % neighborhoods.length], zone: zones[index % zones.length],
      category, delay: 5 + (index * 7) % 31, ambulance: ambulance.id, eta: ambulance.eta, state: states[index % states.length],
      note: ['Paciente estable', 'Requiere evaluación prioritaria', 'Coordinar ingreso con guardia', 'Traslado según disponibilidad'][index % 4],
      sexo: index % 2 === 0 ? 'F' : 'M', triageColor: triageColors[index % triageColors.length], obraSocial: provider,
      afiliado: `DEMO-${String(6000 + index)}`, plan: ['Plan Base', 'Plan Integral', 'Plan Oro'][index % 3], copago: '0',
      telefono: `11${String(50000000 + index * 137)}`, receptor: provider, despachador: ['MMARTINEZ', 'RGOMEZ', 'LPAEZ', 'FSANCHEZ'][index % 4],
      horaEnvio: `${hour}:${minute}`, horaRecepcion: `${hour}:${String((index * 7 + 8) % 60).padStart(2, '0')}`,
      horaDespacho: '', horaLlegada: '', horaFinalizacion: '', medicoAsignado: '', tiempoAtencion: '', recursoNecesario: category === 'Emergencia' ? 'Complejidad media' : category === 'Traslado' ? 'Soporte básico' : 'Traslado programado',
    };
  }),
];
export function initialAmbulanceQueues(): Record<string, string[]> {
  return Object.fromEntries(ambulanceSeed.map(({ id }) => [id, mockOperatorIncidents.filter((incident) => incident.ambulance === id).map((incident) => incident.id)]));
}
export const incidentColumns: Array<{ key: IncidentSortColumn; label: string }> = [
  { key: 'category', label: 'Tipo' }, { key: 'nro', label: 'Nro' }, { key: 'domicilio', label: 'Domicilio' },
  { key: 'title', label: 'Motivo' }, { key: 'edad', label: 'Edad' }, { key: 'barrio', label: 'Zona/Barrio' },
  { key: 'ambulance', label: 'Mvl' }, { key: 'delay', label: 'Duración' }, { key: 'state', label: 'Estado' },
];