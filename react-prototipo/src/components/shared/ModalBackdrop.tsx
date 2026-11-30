import type { ReactNode } from 'react';
import { Modal } from '../Modal';
interface ModalBackdropProps { title: string; badge: string; description: string; onClose: () => void; children: ReactNode }
export function ModalBackdrop({ title, badge, description, onClose, children }: ModalBackdropProps) {
  return <Modal open title={title} badge={badge} description={description} eyebrow="Vista modal" onClose={onClose}>
    {children}
  </Modal>;
}