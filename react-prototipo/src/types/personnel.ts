export const personnelRoles = [
  { value: 'medico', label: 'Médico/a', license: 'required', billingConcept: 'Honorarios médicos' },
  { value: 'enfermero', label: 'Enfermero/a', license: 'required', billingConcept: 'Servicios de enfermería' },
  { value: 'tecnico', label: 'Técnico/a en emergencias', license: 'optional', billingConcept: 'Asistencia técnica en emergencias' },
  { value: 'conductor', label: 'Conductor/a', license: 'none', billingConcept: 'Conducción de ambulancia' },
  { value: 'camillero', label: 'Camillero/a', license: 'none', billingConcept: 'Asistencia de traslado / camillero' },
] as const;

export type PersonnelRole = typeof personnelRoles[number]['value'];
export type PersonnelPhoto = { dataUrl: string; width: number; height: number; fileName: string };
export type PersonnelDraft = {
  firstName: string;
  lastName: string;
  email: string;
  dni: string;
  role: PersonnelRole;
  license: string;
  photo: PersonnelPhoto | null;
  photoAuthorized: boolean;
};
export type Personnel = Omit<PersonnelDraft, 'photo'> & {
  id: string;
  photo: PersonnelPhoto;
  billingConcept: string;
  createdAt: string;
};

export const getPersonnelRole = (role: PersonnelRole) => personnelRoles.find((item) => item.value === role)!;
export const emptyPersonnelDraft = (): PersonnelDraft => ({
  firstName: '', lastName: '', email: '', dni: '', role: 'medico', license: '', photo: null, photoAuthorized: false,
});

export function validatePersonnel(draft: PersonnelDraft, personnel: Personnel[]): string | null {
  if (!draft.firstName.trim() || !draft.lastName.trim()) return 'Completá el nombre y el apellido.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) return 'Ingresá un correo electrónico válido.';
  if (!/^\d{7,8}$/.test(draft.dni.trim())) return 'El DNI debe contener 7 u 8 números, sin puntos.';
  if (personnel.some((person) => person.dni === draft.dni.trim())) return 'Ya existe una persona con ese DNI.';
  if (personnel.some((person) => person.email.toLowerCase() === draft.email.trim().toLowerCase())) return 'Ya existe una persona con ese correo electrónico.';
  const role = personnelRoles.find((item) => item.value === draft.role);
  if (!role) return 'Seleccioná un rol válido.';
  if (role.license === 'required' && !draft.license.trim()) return 'El rol seleccionado requiere matrícula profesional.';
  if (!draft.photo || draft.photo.width < 480 || draft.photo.height < 480 || !draft.photo.dataUrl.startsWith('data:image/jpeg;base64,')) return 'Adjuntá una foto válida de al menos 480 × 480 píxeles.';
  if (!draft.photoAuthorized) return 'Confirmá que tenés autorización para registrar la fotografía.';
  return null;
}