import type { InvoiceRecord } from '../../domain/types';
import { ModalBackdrop } from '../shared/ModalBackdrop';
import { InvoiceTable } from './InvoiceTable';
import { PeriodFields } from './PeriodFields';
interface GenerationModalProps {
  start: string; end: string; rows: InvoiceRecord[]; onStartChange: (value: string) => void;
  onEndChange: (value: string) => void; onConfirm: () => void; onClose: () => void;
}
export function GenerationModal({ start, end, rows, onStartChange, onEndChange, onConfirm, onClose }: GenerationModalProps) {
  return <ModalBackdrop title="Generar facturación" badge="Facturación" description="Visualización de todos los servicios del período antes de confirmar." onClose={onClose}>
    <div className="assignment-modal-grid">
      <div className="card panel wizard-panel"><div className="subtle-label">Período</div><PeriodFields start={start} end={end} onStartChange={onStartChange} onEndChange={onEndChange} /></div>
      <div className="card panel wizard-panel"><div className="subtle-label">Servicios</div><InvoiceTable rows={rows} preview /></div>
      <div className="card panel wizard-panel"><div className="subtle-label">Confirmar</div><div className="callout">Si confirmás, se genera la factura con la visualización del período seleccionado.</div><button className="action primary" onClick={onConfirm}>Confirmar y facturar</button></div>
    </div>
  </ModalBackdrop>;
}