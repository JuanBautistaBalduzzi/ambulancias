import { useState } from 'react';
import type { FormEvent } from 'react';
import { emptyPersonnelDraft, getPersonnelRole, personnelRoles } from '../../types/personnel';
import type { PersonnelDraft, PersonnelRole } from '../../types/personnel';
import { FormField } from '../ui/FormField';
import { PersonnelPhotoUpload } from './PersonnelPhotoUpload';

interface PersonnelFormProps {
  onSubmit: (draft: PersonnelDraft) => Promise<string | null>;
  onCancel: () => void;
  initialDraft?: PersonnelDraft;
}

export function PersonnelForm({ onSubmit, onCancel, initialDraft }: PersonnelFormProps) {
  const [draft, setDraft] = useState<PersonnelDraft>(initialDraft ?? emptyPersonnelDraft);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const role = getPersonnelRole(draft.role);
  const update = (patch: Partial<PersonnelDraft>) => { setDraft((current) => ({ ...current, ...patch })); setError(''); };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (photoBusy || submitting) return;
    setSubmitting(true);
    const result = await onSubmit(draft);
    setError(result ?? '');
    setSubmitting(false);
  };

  return <form className="personnel-form" onSubmit={submit}>
    <div className="personnel-form-grid">
      <PersonnelPhotoUpload value={draft.photo} onChange={(photo) => update({ photo, photoAuthorized: false })} onBusyChange={setPhotoBusy} />
      <div className="personnel-fields-panel">
        <div className="section-head"><div><h3>Datos de la persona</h3><p>Los campos con * son obligatorios.</p></div></div>
        <div className="personnel-fields-grid">
          <FormField id="personnel-firstName" label="Nombre" required><input id="personnel-firstName" className="form-input" required maxLength={80} autoComplete="given-name" value={draft.firstName} onChange={(event) => update({ firstName: event.target.value })} /></FormField>
          <FormField id="personnel-lastName" label="Apellido" required><input id="personnel-lastName" className="form-input" required maxLength={80} autoComplete="family-name" value={draft.lastName} onChange={(event) => update({ lastName: event.target.value })} /></FormField>
          <FormField id="personnel-email" label="Correo electrónico" required><input id="personnel-email" className="form-input" type="email" required maxLength={160} autoComplete="email" placeholder="nombre@ejemplo.com" value={draft.email} onChange={(event) => update({ email: event.target.value })} /></FormField>
          <FormField id="personnel-dni" label="DNI" required hint="7 u 8 números, sin puntos."><input id="personnel-dni" className="form-input" required inputMode="numeric" pattern="[0-9]{7,8}" maxLength={8} aria-describedby="personnel-dni-hint" value={draft.dni} onChange={(event) => update({ dni: event.target.value.replace(/\D/g, '') })} /></FormField>
          <FormField id="personnel-role" label="Rol de la persona" required><select id="personnel-role" className="form-input" value={draft.role} onChange={(event) => update({ role: event.target.value as PersonnelRole, license: '' })}>{personnelRoles.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></FormField>
          {role.license !== 'none' ? <FormField id="personnel-license" label="Matrícula profesional" required={role.license === 'required'} hint={role.license === 'required' ? 'Indicá número y jurisdicción (ej. MN 123456).' : 'Opcional, si corresponde a su formación.'}><input id="personnel-license" className="form-input" required={role.license === 'required'} maxLength={60} aria-describedby="personnel-license-hint" placeholder="Ej. MN 123456" value={draft.license} onChange={(event) => update({ license: event.target.value })} /></FormField> : <div className="personnel-license-note"><strong>No requiere matrícula profesional</strong><small>La licencia de conducir y otras habilitaciones se gestionan por separado.</small></div>}
        </div>
        <div className="personnel-billing-preview"><span className="eyebrow">Clasificación para futura facturación</span><strong>{role.billingConcept}</strong><p>Se guardará el rol <b>{role.label}</b>. La tarifa se definirá en el catálogo, no por la existencia de matrícula.</p></div>
        <label className="personnel-consent"><input type="checkbox" required checked={draft.photoAuthorized} onChange={(event) => update({ photoAuthorized: event.target.checked })} /><span>Confirmo que cuento con autorización de la persona para registrar su fotografía. Un uso biométrico futuro requerirá información, consentimiento y medidas de protección específicas.</span></label>
      </div>
    </div>
    {error && <div className="callout personnel-error" role="alert">{error}</div>}
    <div className="personnel-form-actions"><div className="button-row"><button type="button" className="action" onClick={onCancel} disabled={submitting}>Cancelar</button><button type="submit" className="action primary" disabled={photoBusy || submitting}>{submitting ? 'Guardando…' : photoBusy ? 'Procesando foto…' : 'Dar de alta'}</button></div></div>
  </form>;
}