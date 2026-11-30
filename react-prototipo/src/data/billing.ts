import type { CatalogRow, InvoiceRecord, LiquidationRecord } from '../domain/types';

export const billingGenerationSeed: InvoiceRecord[] = [
  { id: 'GEN-182', period: '01/07 - 10/07', provider: 'PAMI', services: 24, total: '$594.000', state: 'Pendiente' },
  { id: 'GEN-183', period: '01/07 - 10/07', provider: 'Swiss Medical', services: 18, total: '$412.800', state: 'Pendiente' },
  { id: 'GEN-184', period: '01/07 - 10/07', provider: 'OSDE', services: 11, total: '$286.300', state: 'Pendiente' },
  { id: 'GEN-185', period: '01/07 - 10/07', provider: 'Medicus', services: 9, total: '$198.000', state: 'Pendiente' },
  { id: 'GEN-186', period: '01/07 - 10/07', provider: 'Galeno', services: 7, total: '$162.000', state: 'Pendiente' },
  { id: 'GEN-187', period: '01/07 - 10/07', provider: 'PAMI', services: 15, total: '$338.000', state: 'Pendiente' },
  { id: 'GEN-188', period: '01/07 - 10/07', provider: 'OSDE', services: 5, total: '$104.000', state: 'Pendiente' },
  { id: 'GEN-189', period: '01/07 - 10/07', provider: 'Swiss Medical', services: 14, total: '$272.000', state: 'Pendiente' },
  { id: 'GEN-190', period: '01/07 - 10/07', provider: 'Medifé', services: 12, total: '$244.000', state: 'Pendiente' },
  { id: 'GEN-191', period: '01/07 - 10/07', provider: 'PAMI', services: 8, total: '$187.000', state: 'Pendiente' },
];
export const invoiceHistorySeed: InvoiceRecord[] = [
  { id: 'FAC-0182', period: 'Julio 2026', provider: 'Swiss Medical', services: 24, total: '$182.400', state: 'Emitida' },
  { id: 'FAC-0183', period: 'Julio 2026', provider: 'PAMI', services: 38, total: '$311.200', state: 'Emitida' },
  { id: 'FAC-0184', period: 'Junio 2026', provider: 'OSDE', services: 31, total: '$266.000', state: 'Emitida' },
  { id: 'FAC-0185', period: 'Junio 2026', provider: 'Medicus', services: 12, total: '$104.000', state: 'Emitida' },
];
export const liquidationHistorySeed: LiquidationRecord[] = [
  { id: 'LIQ-044', period: 'Julio 2026', provider: 'A-14', total: '$214.000', state: 'Pendiente' },
  { id: 'LIQ-045', period: 'Julio 2026', provider: 'B-03', total: '$148.000', state: 'En revisión' },
  { id: 'LIQ-046', period: 'Junio 2026', provider: 'C-11', total: '$128.500', state: 'Cerrada' },
  { id: 'LIQ-047', period: 'Junio 2026', provider: 'D-08', total: '$98.000', state: 'Cerrada' },
];
export const catalogSeed: CatalogRow[] = [
  { id: 'CAT-001', type: 'Emergencia', provider: 'General', concept: 'Base emergencia', price: '$18.500' },
  { id: 'CAT-002', type: 'Traslado', provider: 'General', concept: 'Traslado programado', price: '$24.000' },
  { id: 'CAT-003', type: 'Extra', provider: 'General', concept: 'Ida y vuelta', price: '$31.000' },
  { id: 'CAT-004', type: 'Emergencia', provider: 'PAMI', concept: 'Rojo / alta complejidad', price: '$42.000' },
  { id: 'CAT-005', type: 'Traslado', provider: 'OSDE', concept: 'Traslado interhospitalario', price: '$36.500' },
];