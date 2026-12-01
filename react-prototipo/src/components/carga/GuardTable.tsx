import type { GuardShift } from '../../domain/types';

function isOvernight(shift: GuardShift): boolean {
  if (shift.endDate && shift.shiftDate && shift.endDate !== shift.shiftDate) return true;
  if (shift.endTime && shift.startTime > shift.endTime) return true;
  return false;
}

export interface GuardTableProps {
  shifts: GuardShift[];
  timeLabel?: string;
  onEdit?: (shift: GuardShift) => void;
  onDelete?: (id: string) => void;
  editingId?: string | null;
}

export function GuardTable({ shifts, timeLabel = 'Inicio', onEdit, onDelete, editingId }: GuardTableProps) {
  const hasActions = !!onEdit || !!onDelete;
  return <div className="guard-table">
    <div className="guard-row guard-head"><span>Unidad</span><span>Ambulanciero</span><span>Día</span><span>{timeLabel}</span><span>Día fin</span><span>Fin</span>{hasActions && <span>Acciones</span>}</div>
    {shifts.map((shift) => {
      const overnight = isOvernight(shift);
      const isEditing = editingId === shift.id;
      return <div className={isEditing ? 'guard-row editing' : 'guard-row'} key={shift.id}>
        <strong>{shift.ambulanceId}</strong>
        <span>{shift.crewMember}</span>
        <span>{shift.shiftDate ?? '—'}</span>
        <span>{shift.startTime}</span>
        <span>{shift.endDate ?? (overnight ? '—' : '—')}</span>
        <span>{shift.endTime ? `${shift.endTime}${overnight ? ' ⚡' : ''}` : '—'}</span>
        {hasActions && <span className="guard-actions">
          {onEdit && <button className="action small" onClick={() => onEdit(shift)} disabled={isEditing}>Editar</button>}
          {onDelete && <button className="action small danger" onClick={() => onDelete(shift.id)} disabled={isEditing}>Borrar</button>}
        </span>}
      </div>;
    })}
  </div>;
}
