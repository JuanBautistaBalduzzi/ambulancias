import type { GuardShift } from '../../domain/types';

function isOvernight(shift: GuardShift): boolean {
  if (shift.endDate && shift.shiftDate && shift.endDate !== shift.shiftDate) return true;
  if (shift.endTime && shift.startTime > shift.endTime) return true;
  return false;
}

export function GuardTable({ shifts, timeLabel = 'Inicio' }: { shifts: GuardShift[]; timeLabel?: string }) {
  return <div className="guard-table">
    <div className="guard-row guard-head"><span>Unidad</span><span>Ambulanciero</span><span>Día</span><span>{timeLabel}</span><span>Día fin</span><span>Fin</span></div>
    {shifts.map((shift) => {
      const overnight = isOvernight(shift);
      return <div className="guard-row" key={shift.id}>
        <strong>{shift.ambulanceId}</strong>
        <span>{shift.crewMember}</span>
        <span>{shift.shiftDate ?? '—'}</span>
        <span>{shift.startTime}</span>
        <span>{shift.endDate ?? (overnight ? '—' : '—')}</span>
        <span>{shift.endTime ? `${shift.endTime}${overnight ? ' ⚡' : ''}` : '—'}</span>
      </div>;
    })}
  </div>;
}
