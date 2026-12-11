import { useEffect, useRef, useState } from 'react';
import { getPersonnelRole, validatePersonnel } from '../types/personnel';
import type { Personnel, PersonnelDraft } from '../types/personnel';
import { useFetch } from './useFetch';
import { apiPost, apiPut, apiDelete, apiUpload, mapPersonnel, type PersonnelResponse } from '../api/client';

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

  const createPersonnel = async (draft: PersonnelDraft): Promise<string | null> => {
    const error = validatePersonnel(draft, currentPersonnel.current);
    if (error) return error;
    const role = getPersonnelRole(draft.role);
    try {
      const created = await apiPost<PersonnelResponse>('/personnel', {
        firstName: draft.firstName.trim(),
        lastName: draft.lastName.trim(),
        email: draft.email.trim().toLowerCase(),
        dni: draft.dni.trim(),
        role: draft.role.toUpperCase(),
        license: role.license === 'none' ? undefined : draft.license.trim() || undefined,
        photoAuthorized: draft.photoAuthorized,
      });
      if (draft.photo?.dataUrl.startsWith('data:image/')) {
        await apiUpload(`/personnel/${created.id}/photo`, dataUrlToBlob(draft.photo.dataUrl)).catch(() => {});
      }
      personnelFetch.refetch();
      return null;
    } catch {
      return 'No se pudo crear el personal. Verificá los datos e intentá nuevamente.';
    }
  };

  const updatePersonnel = async (id: string, draft: PersonnelDraft): Promise<string | null> => {
    const others = currentPersonnel.current.filter((p) => p.id !== id);
    const error = validatePersonnel(draft, others);
    if (error) return error;
    const role = getPersonnelRole(draft.role);
    try {
      await apiPut(`/personnel/${id}`, {
        firstName: draft.firstName.trim(),
        lastName: draft.lastName.trim(),
        email: draft.email.trim().toLowerCase(),
        dni: draft.dni.trim(),
        role: draft.role.toUpperCase(),
        license: role.license === 'none' ? undefined : draft.license.trim() || undefined,
        photoAuthorized: draft.photoAuthorized,
      });
      if (draft.photo?.dataUrl.startsWith('data:image/')) {
        await apiUpload(`/personnel/${id}/photo`, dataUrlToBlob(draft.photo.dataUrl)).catch(() => {});
      }
      personnelFetch.refetch();
      return null;
    } catch {
      return 'No se pudo actualizar el personal. Verificá los datos e intentá nuevamente.';
    }
  };

  const deletePersonnel = async (id: string): Promise<string | null> => {
    try {
      await apiDelete(`/personnel/${id}`);
      personnelFetch.refetch();
      return null;
    } catch {
      return 'No se pudo eliminar el personal.';
    }
  };

  return { personnel, createPersonnel, updatePersonnel, deletePersonnel, loading: personnelFetch.loading };
}
