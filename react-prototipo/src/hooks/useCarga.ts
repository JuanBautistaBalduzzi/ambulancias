import { useState, useEffect, useRef } from 'react';
import type { ChangeEvent } from 'react';
import { initialLoadDraft, recentCasesSeed } from '../data/carga';
import { downloadGuardTemplate, readGuardFile } from '../domain/guardExcel';
import { apiGet, apiPost, apiPut, apiDelete, mapGuardShift, mapIncident, mapPatient, modeToApi, triageToApi, transportTypeToApi, complejidadToApi } from '../api/client';
import type { GuardShiftResponse, IncidentResponse, PatientSearchResponse, GuardShiftCatalogResponse } from '../api/client';
import type { AmbulanceDraft, GuardShift, LoadDraft, LoadStep, LoadTab, PatientRecord, RecentCase } from '../domain/types';
import type { DispatchModel } from './useDispatch';

const emptyAmbulanceDraft = (): AmbulanceDraft => ({ id: '', zone: 'Norte', eta: '10m', crew: '' });

export function useCarga(dispatch: Pick<DispatchModel, 'addAmbulance' | 'applyGuard' | 'refetchIncidents' | 'refetchUnits'>) {
  const [loadModalOpen, setLoadModalOpen] = useState(false);
  const [loadTab, setLoadTab] = useState<LoadTab>('casos');
  const [loadStep, setLoadStep] = useState<LoadStep>(1);
  const [loadDraft, setLoadDraft] = useState(initialLoadDraft);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [recentCases, setRecentCases] = useState<RecentCase[]>(recentCasesSeed);
  const [guardShifts, setGuardShifts] = useState<GuardShift[]>([]);
  const [guardPreview, setGuardPreview] = useState<GuardShift[]>([]);
  const [guardFileName, setGuardFileName] = useState('');
  const [guardImportError, setGuardImportError] = useState('');
  const [guardError, setGuardError] = useState('');
  const [editingShift, setEditingShift] = useState<GuardShift | null>(null);
  const [shiftDraft, setShiftDraft] = useState<{ ambulanceId: string; personnelId: string; startTime: string; endTime: string; shiftDate: string; endDate: string }>({ ambulanceId: '', personnelId: '', startTime: '08:00', endTime: '20:00', shiftDate: '', endDate: '' });
  const [catalog, setCatalog] = useState<GuardShiftCatalogResponse>({ ambulances: [], personnel: [] });
  const [ambulanceError, setAmbulanceError] = useState('');
  const [ambulanceDraft, setAmbulanceDraft] = useState(emptyAmbulanceDraft);

  const [matchingPatients, setMatchingPatients] = useState<PatientRecord[]>([]);
  const [patientSearching, setPatientSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selectedPatient = matchingPatients.find((p) => p.id === loadDraft.selectedPatientId) ?? null;

  useEffect(() => {
    const q = loadDraft.query.trim();
    if (q.length < 2) { setMatchingPatients([]); setPatientSearching(false); return; }
    setPatientSearching(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      apiGet<PatientSearchResponse[]>(`/patients?q=${encodeURIComponent(q)}`)
        .then((list) => setMatchingPatients(list.map(mapPatient)))
        .catch(() => setMatchingPatients([]))
        .finally(() => setPatientSearching(false));
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [loadDraft.query]);

  useEffect(() => {
    apiGet<IncidentResponse[]>('/incidents')
      .then((list) => {
        setRecentCases(list.map((r) => {
          const inc = mapIncident(r);
          return {
            id: inc.nro, time: r.createdAt ? new Date(r.createdAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '',
            patient: inc.patient, dni: r.patientDni ?? '', obraSocial: inc.obraSocial,
            afiliado: inc.afiliado, plan: inc.plan,           mode: inc.category === 'Traslado' ? 'Traslado' : inc.category === 'Evento' ? 'Evento' : 'Emergencia',
            detail: `Triage ${inc.triageColor}`, status: inc.state,
          };
        }));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    apiGet<GuardShiftResponse[]>('/guard-shifts')
      .then((list) => setGuardShifts(list.map(mapGuardShift)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    apiGet<GuardShiftCatalogResponse>('/guard-shifts/catalog')
      .then(setCatalog)
      .catch(() => {});
  }, []);

  const resetWizard = () => { setLoadDraft(initialLoadDraft()); setLoadStep(1); setSelectedSymptoms([]); setSaveError(null); };

  const saveNewCase = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      let dni = loadDraft.dni.trim();
      const isRegistered = !!selectedPatient;
      if (!isRegistered) {
        if (!loadDraft.fullName.trim() || !dni) throw new Error('Nombre y DNI del paciente son obligatorios');
        const created = await apiPost<PatientSearchResponse>('/patients', {
          fullName: loadDraft.fullName.trim(),
          dni,
          obraSocial: loadDraft.obraSocial || null,
          afiliado: loadDraft.afiliado || null,
          plan: loadDraft.plan || null,
        });
        dni = created.dni;
      }
      const nro = `C-${Math.floor(Date.now() / 1000).toString().slice(-6)}`;
      const fullAddress = [
        loadDraft.address,
        loadDraft.crossStreet1 && loadDraft.crossStreet2 ? `entre ${loadDraft.crossStreet1} y ${loadDraft.crossStreet2}` : '',
      ].filter(Boolean).join(' — ');
      await apiPost('/incidents', {
        nro,
        patientDni: dni,
        triageLevel: triageToApi(loadDraft.triageLevel),
        category: modeToApi(loadDraft.mode),
        mode: modeToApi(loadDraft.mode),
        title: loadDraft.triageNote || null,
        address: fullAddress || null,
        age: loadDraft.age || null,
        sex: loadDraft.sex || null,
        neighborhood: loadDraft.neighborhood || null,
        zone: loadDraft.zone || null,
        copago: Number(loadDraft.copago) || 0,
        complexity: loadDraft.mode === 'Traslado' ? complejidadToApi(loadDraft.complejidad) : null,
        transportType: loadDraft.mode === 'Traslado'
          ? (loadDraft.complejidad === 'Común sin médico' ? transportTypeToApi(loadDraft.transportType) : 'CAMILLA')
          : null,
        destinationHospital: loadDraft.mode === 'Traslado' ? (loadDraft.hospital || null) : null,
        needsReturn: loadDraft.mode === 'Traslado' ? loadDraft.needsReturn : false,
        latitude: loadDraft.lat ?? null,
        longitude: loadDraft.lng ?? null,
        note: selectedSymptoms.length ? `Síntomas: ${selectedSymptoms.join(', ')}` : null,
        eventType: loadDraft.mode === 'Evento' ? (loadDraft.eventType || null) : null,
        eventStart: loadDraft.mode === 'Evento' && loadDraft.eventStart ? new Date(loadDraft.eventStart).toISOString() : null,
        eventHours: loadDraft.mode === 'Evento' && loadDraft.eventHours ? Number(loadDraft.eventHours) : null,
      });
      apiGet<IncidentResponse[]>('/incidents')
        .then((list) => {
          setRecentCases(list.map((r) => {
            const inc = mapIncident(r);
            return {
              id: inc.nro, time: r.createdAt ? new Date(r.createdAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '',
              patient: inc.patient, dni: r.patientDni ?? '', obraSocial: inc.obraSocial,
              afiliado: inc.afiliado, plan: inc.plan,           mode: inc.category === 'Traslado' ? 'Traslado' : inc.category === 'Evento' ? 'Evento' : 'Emergencia',
              detail: `Triage ${inc.triageColor}`, status: inc.state,
            };
          }));
        })
        .catch(() => {});
      dispatch.refetchIncidents?.();
      resetWizard();
      setLoadModalOpen(false);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Error al guardar el caso');
    } finally {
      setSaving(false);
    }
  };

  const updateLoadDraft = (patch: Partial<LoadDraft>) => setLoadDraft((current) => ({ ...current, ...patch }));
  const selectPatient = (patient: PatientRecord) => setLoadDraft((current) => ({
    ...current, query: patient.fullName, selectedPatientId: patient.id, fullName: patient.fullName,
    dni: patient.dni, obraSocial: patient.obraSocial, afiliado: patient.afiliado, plan: patient.plan,
    mode: patient.defaultMode, hospital: patient.defaultHospital,
  }));
  const handleGuardFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    setGuardFileName(file.name); setGuardImportError('');
    try {
      const parsed = await readGuardFile(file);
      setGuardPreview(parsed);
      if (!parsed.length) setGuardImportError('No se encontraron filas válidas. Usá las columnas Unidad, Ambulanciero y Hora.');
    } catch {
      setGuardPreview([]); setGuardImportError('No se pudo leer el archivo. Verificá que sea un Excel válido.');
    }
    event.currentTarget.value = '';
  };
  const confirmGuardImport = async () => {
    if (!guardPreview.length) return;
    try {
      await apiPost('/guard-shifts/bulk', guardPreview.map((s) => ({
        unitCode: s.ambulanceId,
        personnelName: s.crewMember,
        personnelDni: s.crewDni ?? '',
        personnelRole: s.crewRole ?? null,
        startTime: s.startTime,
        endTime: s.endTime ?? null,
        shiftDate: s.shiftDate ?? null,
        endDate: s.endDate ?? null,
      })));
      refetchGuardShifts(); dispatch.applyGuard(guardPreview); setGuardPreview([]);
      dispatch.refetchUnits?.();
    } catch {
      setGuardImportError('Error al importar la guardia al servidor.');
    }
  };
  const refetchGuardShifts = () => {
    apiGet<GuardShiftResponse[]>('/guard-shifts')
      .then((list) => setGuardShifts(list.map(mapGuardShift)))
      .catch(() => {});
  };
  const addGuardShift = async () => {
    if (!shiftDraft.ambulanceId || !shiftDraft.personnelId || !shiftDraft.shiftDate) return;
    setGuardError('');
    try {
      await apiPost('/guard-shifts', {
        ambulanceId: Number(shiftDraft.ambulanceId),
        personnelId: Number(shiftDraft.personnelId),
        startTime: shiftDraft.startTime,
        endTime: shiftDraft.endTime || null,
        shiftDate: shiftDraft.shiftDate,
        endDate: shiftDraft.endDate || null,
      });
      refetchGuardShifts();
      setShiftDraft({ ambulanceId: '', personnelId: '', startTime: '08:00', endTime: '20:00', shiftDate: shiftDraft.shiftDate, endDate: '' });
    } catch {
      setGuardError('No se pudo crear la guardia.');
    }
  };
  const saveEditShift = async () => {
    if (!editingShift) return;
    setGuardError('');
    try {
      await apiPut(`/guard-shifts/${editingShift.id}`, {
        ambulanceId: Number(shiftDraft.ambulanceId),
        personnelId: Number(shiftDraft.personnelId),
        startTime: shiftDraft.startTime,
        endTime: shiftDraft.endTime || null,
        shiftDate: shiftDraft.shiftDate,
        endDate: shiftDraft.endDate || null,
      });
      setEditingShift(null);
      refetchGuardShifts();
    } catch {
      setGuardError('No se pudo actualizar la guardia.');
    }
  };
  const deleteGuardShift = async (id: string) => {
    if (!confirm('¿Eliminar este turno de guardia?')) return;
    setGuardError('');
    try {
      await apiDelete(`/guard-shifts/${id}`);
      refetchGuardShifts();
    } catch {
      setGuardError('No se pudo eliminar la guardia.');
    }
  };
  const startEditShift = (shift: GuardShift) => {
    setEditingShift(shift);
    setShiftDraft({
      ambulanceId: shift.ambulanceIdNumeric ? String(shift.ambulanceIdNumeric) : '',
      personnelId: shift.personnelIdNumeric ? String(shift.personnelIdNumeric) : '',
      startTime: shift.startTime,
      endTime: shift.endTime ?? '',
      shiftDate: shift.shiftDate ?? '',
      endDate: shift.endDate ?? '',
    });
  };
  const cancelEditShift = () => { setEditingShift(null); };
  const addAmbulance = async () => {
    const id = ambulanceDraft.id.trim().toUpperCase();
    if (!id) return;
    setAmbulanceError('');
    try {
      await apiPost('/ambulances', {
        unitCode: id,
        name: id,
        zone: ambulanceDraft.zone ? ambulanceDraft.zone.toUpperCase() : null,
        crew: ambulanceDraft.crew || null,
      });
      if (dispatch.addAmbulance(ambulanceDraft)) setAmbulanceDraft(emptyAmbulanceDraft());
      dispatch.refetchUnits?.();
    } catch {
      setAmbulanceError(`No se pudo crear la ambulancia ${id}.`);
    }
  };
  const openLoadModal = () => { resetWizard(); setLoadModalOpen(true); };
  const handleLoadStepChange = (step: LoadStep) => {
    if (step === 2 && !loadDraft.selectedPatientId && matchingPatients[0]) selectPatient(matchingPatients[0]);
    setLoadStep(step);
  };
  return {
    loadModalOpen, setLoadModalOpen, loadTab, setLoadTab, loadStep, loadDraft,
    selectedSymptoms, setSelectedSymptoms, recentCases, guardShifts, guardPreview, setGuardPreview,
    guardFileName, guardImportError, ambulanceError, ambulanceDraft, setAmbulanceDraft,
    selectedPatient, matchingPatients, patientSearching, saving, saveError,
    saveNewCase, updateLoadDraft, selectPatient, handleGuardFile,
    confirmGuardImport, downloadGuardTemplate, addAmbulance, openLoadModal, handleLoadStepChange,
    guardError, editingShift, shiftDraft, setShiftDraft, catalog,
    addGuardShift, saveEditShift, deleteGuardShift, startEditShift, cancelEditShift,
  };
}
export type CargaModel = ReturnType<typeof useCarga>;
