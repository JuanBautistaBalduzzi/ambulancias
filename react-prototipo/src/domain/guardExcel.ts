import * as XLSX from 'xlsx';
import type { GuardShift } from './types';

export async function readGuardFile(file: File): Promise<GuardShift[]> {
  const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
  const worksheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!worksheet) return [];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });
  return rows.map((row, index) => {
    const normalized = Object.fromEntries(Object.entries(row).map(([key, value]) => [
      key.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ''), value,
    ]));
    const ambulanceId = String(normalized.unidad || normalized.ambulancia || normalized.movil || '').trim();
    const crewMember = String(normalized.ambulanciero || normalized.chofer || normalized.personal || '').trim();
    const crewDni = String(normalized.dni || normalized.documento || '').trim();
    const crewRole = String(normalized.rol || normalized.tipo || normalized.funcion || '').trim().toUpperCase();
    const rawTime = normalized.hora || normalized.ingreso || normalized.inicio || '';
    const startTime = typeof rawTime === 'number' ? XLSX.SSF.format('hh:mm', rawTime) : String(rawTime).trim();
    const rawEndTime = normalized.horafin || normalized.fin || normalized.salida || '';
    const endTime = typeof rawEndTime === 'number' ? XLSX.SSF.format('hh:mm', rawEndTime) : String(rawEndTime).trim();
    const rawDate = normalized.dia || normalized.fecha || '';
    let shiftDate = '';
    if (typeof rawDate === 'number') {
      const date = XLSX.SSF.parse_date_code(rawDate);
      if (date) shiftDate = `${date.y}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`;
    } else {
      const parsed = String(rawDate).trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(parsed)) shiftDate = parsed;
      else if (/^\d{2}\/\d{2}\/\d{4}$/.test(parsed)) {
        const [d, m, y] = parsed.split('/');
        shiftDate = `${y}-${m}-${d}`;
      }
    }
    const rawEndDate = normalized.diafin || normalized.fechafin || normalized.fechasalida || '';
    let endDate = '';
    if (typeof rawEndDate === 'number') {
      const date = XLSX.SSF.parse_date_code(rawEndDate);
      if (date) endDate = `${date.y}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`;
    } else {
      const parsed = String(rawEndDate).trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(parsed)) endDate = parsed;
      else if (/^\d{2}\/\d{2}\/\d{4}$/.test(parsed)) {
        const [d, m, y] = parsed.split('/');
        endDate = `${y}-${m}-${d}`;
      }
    }
    return { id: `IMPORT-${Date.now()}-${index}`, ambulanceId, crewMember, startTime, endTime: endTime || undefined, shiftDate: shiftDate || undefined, endDate: endDate || undefined, crewDni: crewDni || undefined, crewRole: crewRole || undefined };
  }).filter((row) => row.ambulanceId && row.crewMember && row.startTime);
}
export function downloadGuardTemplate() {
  const worksheet = XLSX.utils.json_to_sheet([
    { Unidad: 'A-14', Ambulanciero: 'Juan Pérez', DNI: '12345678', Rol: 'CONDUCTOR', Hora: '08:00', 'Hora fin': '20:00', Dia: '2026-11-20', 'Dia fin': '2026-11-20' },
    { Unidad: 'B-03', Ambulanciero: 'Sofía Martínez', DNI: '87654321', Rol: 'MEDICO', Hora: '20:00', 'Hora fin': '08:00', Dia: '2026-11-20', 'Dia fin': '2026-11-21' },
  ]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Guardia');
  XLSX.writeFile(workbook, 'plantilla-guardia.xlsx');
}
