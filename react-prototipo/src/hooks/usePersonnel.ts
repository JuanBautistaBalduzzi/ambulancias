import { useEffect, useRef, useState } from 'react';
import { getPersonnelRole, validatePersonnel } from '../types/personnel';
import type { Personnel, PersonnelDraft } from '../types/personnel';
import { useFetch } from './useFetch';
import { apiPost, apiUpload, mapPersonnel, type PersonnelResponse } from '../api/client';

function dataUrlToBlob(dataUrl: string): Blob {
  const [meta, base64] = dataUrl.split(',');
  const mime = meta.match(/:(.*?);/)?.[1] ?? 'image/jpeg';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export function usePersonnel() {
  const [personnel, setPersonnel] = useState<Personnel[]>([]);
  const currentPersonnel = useRef(personnel);
  currentPersonnel.current = personnel;

  const personnelFetch = useFetch<Personnel[], PersonnelResponse[]>(
    '/api/personnel',
    (raw) => raw.map(mapPersonnel),
  );

  useEffect(() => {
    if (personnelFetch.data) setPersonnel(personnelFetch.data);
  }, [personnelFetch.data]);

  const createPersonnel = (draft: PersonnelDraft): string | null => {
    const error = validatePersonnel(draft, currentPersonnel.current);
    if (error) return error;
    const role = getPersonnelRole(draft.role);
    const person: Personnel = {
      ...draft,
      id: crypto.randomUUID(),
      firstName: draft.firstName.trim(),
      lastName: draft.lastName.trim(),
      email: draft.email.trim().toLowerCase(),
      dni: draft.dni.trim(),
      license: role.license === 'none' ? '' : draft.license.trim(),
      photo: { ...draft.photo! },
      billingConcept: role.billingConcept,
      createdAt: new Date().toISOString(),
    };
    currentPersonnel.current = [person, ...currentPersonnel.current];
    setPersonnel(currentPersonnel.current);
    apiPost<PersonnelResponse>('/personnel', {
      firstName: person.firstName,
      lastName: person.lastName,
      email: person.email,
      dni: person.dni,
      role: person.role.toUpperCase(),
      license: person.license || undefined,
      photoAuthorized: person.photoAuthorized,
    }).then(async (created) => {
      if (person.photo.dataUrl.startsWith('data:image/')) {
        await apiUpload(`/personnel/${created.id}/photo`, dataUrlToBlob(person.photo.dataUrl)).catch(() => {});
      }
      personnelFetch.refetch();
    }).catch(() => {});
    return null;
  };

  return { personnel, createPersonnel };
}
