import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { loadSteps, symptoms, triageLegend } from '../../data/carga';
import type { Complejidad, LoadDraft, LoadStep, PatientRecord, TriageLevel, TransportType } from '../../domain/types';
import { ModalBackdrop } from '../shared/ModalBackdrop';
import { apiPost, type TriageSuggestionResponse, type TriageQuestionnaireRequest } from '../../api/client';

const TRIAGE_COLORS: { level: TriageLevel; color: string }[] = [
  { level: 'Rojo fuerte', color: '#B71C1C' },
  { level: 'Rojo suave', color: '#EF5350' },
  { level: 'Violeta', color: '#7B1FA2' },
  { level: 'Amarillo', color: '#F9A825' },
  { level: 'Celeste', color: '#4FC3F7' },
  { level: 'Verde', color: '#43A047' },
  { level: 'Negro', color: '#212121' },
];

const DEFAULT_CENTER: [number, number] = [-34.6037, -58.3816];

const COMPLEJIDAD_OPTIONS: Complejidad[] = [
  'Común sin médico', 'Común con médico', 'UTIM', 'UTIM respirado',
  'Común pediátrica', 'UTIM pediátrica', 'Común neonatal', 'UTIM neonatal',
];

function LocationMap({ lat, lng, onPick }: { lat: number | null; lng: number | null; onPick: (lat: number, lng: number) => void }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, { zoomControl: true, scrollWheelZoom: true }).setView(DEFAULT_CENTER, 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap' }).addTo(map);
    map.on('click', (e: L.LeafletMouseEvent) => onPickRef.current(e.latlng.lat, e.latlng.lng));
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; markerRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || lat == null || lng == null) return;
    const pos: [number, number] = [lat, lng];
    if (markerRef.current) markerRef.current.setLatLng(pos);
    else markerRef.current = L.marker(pos, { draggable: true }).addTo(map).on('dragend', (e) => { const m = e.target as L.Marker; const ll = m.getLatLng(); onPickRef.current(ll.lat, ll.lng); });
    map.setView(pos, 15, { animate: true });
  }, [lat, lng]);

  return <div ref={containerRef} className="wizard-location-map" />;
}

export interface LoadWizardProps {
  step: LoadStep; draft: LoadDraft; selectedPatient: PatientRecord | null; matchingPatients: PatientRecord[];
  patientSearching: boolean; saving: boolean; saveError: string | null;
  selectedSymptoms: string[]; onSymptomsChange: Dispatch<SetStateAction<string[]>>;
  onDraftChange: (patch: Partial<LoadDraft>) => void; onSelectPatient: (patient: PatientRecord) => void;
  onStepChange: (step: LoadStep) => void; onSave: () => void; onClose: () => void;
}
export function LoadWizard({ step, draft, selectedPatient, matchingPatients, patientSearching, saving, saveError, selectedSymptoms, onSymptomsChange, onDraftChange, onSelectPatient, onStepChange, onSave, onClose }: LoadWizardProps) {
  const [geocoding, setGeocoding] = useState(false);
  const [stepError, setStepError] = useState('');
  const geocodeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const geocodeAbortRef = useRef<AbortController | null>(null);

  const [triageSuggestion, setTriageSuggestion] = useState<TriageSuggestionResponse | null>(null);
  const [triageLoading, setTriageLoading] = useState(false);
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);
  const [questionnaire, setQuestionnaire] = useState<TriageQuestionnaireRequest>({ breathing: true, hasPulse: true, followsCommands: true, canWalk: false });

  const suggestTriage = async () => {
    setTriageLoading(true);
    try {
      const result = await apiPost<TriageSuggestionResponse>('/triage/suggest', {
        symptoms: selectedSymptoms,
        mode: draft.mode === 'Traslado' ? 'TRASLADO' : 'EMERGENCIA',
      });
      setTriageSuggestion(result);
      onDraftChange({ triageLevel: result.label as TriageLevel });
    } catch { setTriageSuggestion(null); }
    finally { setTriageLoading(false); }
  };

  const suggestFromQuestionnaire = async () => {
    setTriageLoading(true);
    try {
      const result = await apiPost<TriageSuggestionResponse>('/triage/suggest', { questionnaire });
      setTriageSuggestion(result);
      onDraftChange({ triageLevel: result.label as TriageLevel });
      setShowQuestionnaire(false);
    } catch { setTriageSuggestion(null); }
    finally { setTriageLoading(false); }
  };

  const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

  const runGeocode = (address: string, neighborhood: string) => {
    if (geocodeTimer.current) clearTimeout(geocodeTimer.current);
    if (address.trim().length < 5) { setGeocoding(false); return; }
    const parts = [address.trim(), neighborhood.trim(), 'Argentina'].filter(Boolean).join(', ');
    const nbNorm = normalize(neighborhood);
    geocodeTimer.current = setTimeout(() => {
      geocodeAbortRef.current?.abort();
      const ctrl = new AbortController();
      geocodeAbortRef.current = ctrl;
      setGeocoding(true);
      fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(parts)}&limit=5`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((results) => {
          if (!results?.length) return;
          const match = nbNorm
            ? results.find((r: { display_name?: string }) => normalize(r.display_name ?? '').includes(nbNorm))
            : null;
          const best = match ?? results[0];
          onDraftChange({ lat: parseFloat(best.lat), lng: parseFloat(best.lon) });
        })
        .catch(() => {})
        .finally(() => { if (!ctrl.signal.aborted) setGeocoding(false); });
    }, 800);
  };

  const handleAddressSearch = (value: string) => {
    onDraftChange({ address: value });
    runGeocode(value, draft.neighborhood);
  };

  const handleNeighborhoodChange = (value: string) => {
    onDraftChange({ neighborhood: value });
    runGeocode(draft.address, value);
  };

  const handleCrossStreetChange = (which: 1 | 2, value: string) => {
    onDraftChange(which === 1 ? { crossStreet1: value } : { crossStreet2: value });
  };

  const handlePick = useCallback((la: number, ln: number) => onDraftChange({ lat: la, lng: ln }), [onDraftChange]);

  const validateStep = (s: LoadStep): string => {
    if (s === 1 && !selectedPatient && (!draft.fullName.trim() || !draft.dni.trim())) return 'Completá nombre y DNI del paciente, o seleccioná uno de la búsqueda.';
    if (s === 3 && !draft.address.trim()) return 'Ingresá la dirección del incidente.';
    if (s === 4 && draft.mode === 'Traslado' && !draft.complejidad) return 'Seleccioná la complejidad del traslado.';
    if (s === 4 && draft.mode === 'Evento' && !draft.eventType.trim()) return 'Ingresá el tipo de evento.';
    return '';
  };
  const advance = () => { const err = validateStep(step); if (err) { setStepError(err); return; } setStepError(''); onStepChange((step + 1) as LoadStep); };

  return <ModalBackdrop title="Carga de servicio" badge="Nuevo caso" description="Alta por pasos con autocompletado, cobertura, ubicación, triage o traslado y guardado al final." onClose={onClose}>
    <div className="wizard-shell">
      <div className="wizard-steps">{loadSteps.map((item, index) => {
        const number = (index + 1) as LoadStep;
        return <button key={item.title} className={step === number ? 'wizard-step active' : step > number ? 'wizard-step done' : 'wizard-step'} onClick={() => onStepChange(number)}><strong>{number}</strong><span>{item.title}<small>{item.help}</small></span></button>;
      })}</div>
      {step === 1 && <div className="wizard-step1-stack">
        <div className="card panel wizard-search-bar">
          <div className="subtle-label">Buscador inteligente</div>
          <input className="form-input wizard-search-input" value={draft.query} onChange={(event) => onDraftChange({ query: event.currentTarget.value, selectedPatientId: null })} placeholder="Buscar paciente por nombre, DNI, afiliado o plan..." />
          <div className="autocomplete-list">
            {patientSearching && <div className="autocomplete-item"><span>Buscando en la base de datos...</span></div>}
            {!patientSearching && draft.query.trim().length >= 2 && matchingPatients.length === 0 && <div className="autocomplete-item"><strong>Sin coincidencias</strong><span>Completá los datos manualmente abajo</span></div>}
            {matchingPatients.slice(0, 6).map((patient) => <button key={patient.id} className={draft.selectedPatientId === patient.id ? 'autocomplete-item active' : 'autocomplete-item'} onClick={() => onSelectPatient(patient)}><strong>{patient.fullName}</strong><span>DNI {patient.dni} · {patient.obraSocial} · Afiliado {patient.afiliado} · {patient.plan}</span></button>)}
          </div>
        </div>
        <div className="card panel wizard-panel"><div className="subtle-label">{selectedPatient ? 'Paciente elegido' : 'Carga manual de datos'}</div>
          {selectedPatient ? <><div className="patient-box"><div><strong>{selectedPatient.fullName}</strong><span>DNI {selectedPatient.dni} · {selectedPatient.obraSocial} · Plan {selectedPatient.plan}</span></div><span className="pill ok">Autocompletado</span></div>
            <div className="mini-table"><div>Afiliado <strong>{selectedPatient.afiliado}</strong></div><div>Obra social <strong>{selectedPatient.obraSocial}</strong></div><div>Plan <strong>{selectedPatient.plan}</strong></div><div>Modalidad sugerida <strong>{selectedPatient.defaultMode}</strong></div></div></> : <div className="wizard-manual-grid">
              <div className="callout">No se encontró el paciente. Completá los datos para darlo de alta al guardar el caso.</div>
              <div className="field-row"><label>Nombre y apellido</label><input className="form-input" value={draft.fullName} onChange={(event) => onDraftChange({ fullName: event.currentTarget.value })} placeholder="Ej: Juan Pérez" /></div>
              <div className="field-row"><label>DNI</label><input className="form-input" value={draft.dni} onChange={(event) => onDraftChange({ dni: event.currentTarget.value })} placeholder="Ej: 30123456" /></div>
              <div className="field-row"><label>Edad</label><input className="form-input" value={draft.age} onChange={(event) => onDraftChange({ age: event.currentTarget.value })} placeholder="Ej: 45" /></div>
              <div className="field-row"><label>Sexo</label><select className="form-input" value={draft.sex} onChange={(event) => onDraftChange({ sex: event.currentTarget.value })}><option value="">—</option><option value="M">Masculino</option><option value="F">Femenino</option></select></div>

            </div>}
        </div>
      </div>}
      {step === 2 && <div className="wizard-grid">
        <div className="card panel wizard-panel"><div className="subtle-label">Cobertura</div><div className="stack">
          <div className="field-row"><label>Obra social</label><input className="form-input" value={draft.obraSocial} onChange={(event) => onDraftChange({ obraSocial: event.currentTarget.value })} /></div>
          <div className="field-row"><label>Número de afiliado</label><input className="form-input" value={draft.afiliado} onChange={(event) => onDraftChange({ afiliado: event.currentTarget.value })} /></div>
          <div className="field-row"><label>Plan</label><input className="form-input" value={draft.plan} onChange={(event) => onDraftChange({ plan: event.currentTarget.value })} /></div>
          <div className="field-row"><label>Copago ($)</label><input type="number" min="0" step="0.01" className="form-input" value={draft.copago} onChange={(event) => onDraftChange({ copago: event.currentTarget.value })} /></div>
        </div></div>
        <div className="card panel wizard-panel"><div className="subtle-label">Cobertura seleccionada</div>
          <div className="assignment-box"><strong>{draft.fullName || 'Paciente sin seleccionar'}</strong><span>{draft.obraSocial || 'Obra social'} · {draft.afiliado || 'Afiliado'} · {draft.plan || 'Plan'}</span></div>
          <div className="mini-table"><div>Paciente <strong>{draft.fullName || 'Pendiente'}</strong></div><div>DNI <strong>{draft.dni || 'Pendiente'}</strong></div><div>Obra social <strong>{draft.obraSocial || 'Pendiente'}</strong></div><div>Afiliado <strong>{draft.afiliado || 'Pendiente'}</strong></div></div>
        </div>
      </div>}
      {step === 3 && <div className="wizard-location-layout">
        <div className="card panel wizard-location-form">
          <div className="subtle-label">Domicilio del incidente</div>
          <div className="stack">
            <div className="field-row"><label>Dirección</label><input className="form-input" value={draft.address} onChange={(event) => handleAddressSearch(event.currentTarget.value)} placeholder="Ej: Av. Corrientes 1234, CABA" /></div>
            <div className="wizard-cross-streets">
              <div className="field-row"><label>Entre calle</label><input className="form-input" value={draft.crossStreet1} onChange={(event) => handleCrossStreetChange(1, event.currentTarget.value)} placeholder="Ej: Av. Callao" /></div>
              <div className="field-row"><label>Y calle</label><input className="form-input" value={draft.crossStreet2} onChange={(event) => handleCrossStreetChange(2, event.currentTarget.value)} placeholder="Ej: Maipú" /></div>
            </div>
            <div className="wizard-cross-streets">
              <div className="field-row"><label>Barrio</label><input className="form-input" value={draft.neighborhood} onChange={(event) => handleNeighborhoodChange(event.currentTarget.value)} placeholder="Ej: Adrogue" /></div>
              <div className="field-row"><label>Zona</label><select className="form-input" value={draft.zone} onChange={(event) => onDraftChange({ zone: event.currentTarget.value })}><option value="">—</option><option value="NORTE">Norte</option><option value="CENTRO">Centro</option><option value="SUR">Sur</option><option value="OESTE">Oeste</option></select></div>
            </div>
            {geocoding && <div className="callout">Buscando dirección en el mapa...</div>}
            {draft.lat != null && draft.lng != null && <div className="callout">Ubicación confirmada: {draft.lat.toFixed(4)}, {draft.lng.toFixed(4)}. Podés arrastrar el marcador para ajustar.</div>}
          </div>
        </div>
        <div className="card panel wizard-location-map-wrap">
          <div className="subtle-label">Mapa de ubicación</div>
          <LocationMap lat={draft.lat} lng={draft.lng} onPick={handlePick} />
        </div>
      </div>}
      {step === 4 && <div className="wizard-full-width">
        <div className="card panel wizard-panel"><div className="subtle-label">Tipo de caso</div>
          <div className="mode-switch"><button className={draft.mode === 'Emergencia' ? 'mode-chip active' : 'mode-chip'} onClick={() => onDraftChange({ mode: 'Emergencia', triageLevel: draft.triageLevel === 'Celeste' ? 'Amarillo' : draft.triageLevel })}>Emergencia</button><button className={draft.mode === 'Traslado' ? 'mode-chip active' : 'mode-chip'} onClick={() => onDraftChange({ mode: 'Traslado', triageLevel: 'Celeste' })}>Traslado</button><button className={draft.mode === 'Evento' ? 'mode-chip active' : 'mode-chip'} onClick={() => onDraftChange({ mode: 'Evento', triageLevel: 'Verde' })}>Evento</button></div>
          {draft.mode === 'Emergencia' ? <div className="wizard-triage-grid">
            <div className="field-row"><label>Nivel de triage</label>
              <div className="triage-color-row">{TRIAGE_COLORS.map(({ level, color }) => (
                <button key={level} className={draft.triageLevel === level ? 'triage-tag active' : 'triage-tag'} style={{ borderColor: color, backgroundColor: draft.triageLevel === level ? color : 'transparent', color: draft.triageLevel === level ? '#fff' : color }} onClick={() => onDraftChange({ triageLevel: level })}>{level}</button>
              ))}</div>
            </div>
            <div className="callout">{draft.triageLevel}: {triageLegend[draft.triageLevel]}</div>
            <div className="button-row">
              <button className="action primary" onClick={suggestTriage} disabled={triageLoading}>{triageLoading ? 'Analizando...' : 'Sugerir triage'}</button>
              <button className="action" onClick={() => setShowQuestionnaire(true)}>Cuestionario START</button>
            </div>
            {triageSuggestion && <div className="callout triage-suggestion" style={{ borderLeftColor: triageSuggestion.color }}><strong>Sugerencia: {triageSuggestion.label}</strong><span>{triageSuggestion.reason}</span></div>}
            <div className="chips-wrap compact-wrap">{symptoms.map((symptom) => <button key={symptom} className={selectedSymptoms.includes(symptom) ? 'symptom active' : 'symptom'} onClick={() => onSymptomsChange((current) => current.includes(symptom) ? current.filter((item) => item !== symptom) : [...current, symptom])}>{symptom}</button>)}</div>
            <div className="field-row"><label>Motivo / observación</label><textarea className="form-input text-area" value={draft.triageNote} onChange={(event) => onDraftChange({ triageNote: event.currentTarget.value })} /></div>
          </div> : draft.mode === 'Traslado' ? <div className="wizard-triage-grid">
            <div className="callout">Traslado programado: triage celeste asignado automáticamente.</div>
            <div className="field-row"><label>Complejidad</label>
              <div className="chips-wrap compact-wrap">{COMPLEJIDAD_OPTIONS.map((c) => (
                <button key={c} className={draft.complejidad === c ? 'symptom active' : 'symptom'} onClick={() => onDraftChange({ complejidad: c, transportType: c === 'Común sin médico' ? '' : 'Camilla' })}>{c}</button>
              ))}</div>
            </div>
            {draft.complejidad === 'Común sin médico' && <div className="field-row"><label>Tipo de transporte</label>
              <div className="triage-color-row">{(['Camilla', 'Silla de ruedas'] as TransportType[]).map((tt) => (
                <button key={tt} className={draft.transportType === tt ? 'triage-tag active' : 'triage-tag'} onClick={() => onDraftChange({ transportType: tt })}>{tt}</button>
              ))}</div>
            </div>}
            {draft.complejidad && draft.complejidad !== 'Común sin médico' && <div className="callout">Transporte en camilla.</div>}
            <div className="field-row"><label>Hospital destino</label><input className="form-input" value={draft.hospital} onChange={(event) => onDraftChange({ hospital: event.currentTarget.value })} /></div>
            <div className="field-row"><label>Fecha / hora</label><input type="datetime-local" className="form-input" value={draft.schedule} onChange={(event) => onDraftChange({ schedule: event.currentTarget.value })} /></div>
            <label className="toggle-row"><input type="checkbox" checked={draft.needsReturn} onChange={(event) => onDraftChange({ needsReturn: event.currentTarget.checked })} /><span>Necesita vuelta</span></label>
            <div className="callout">{draft.needsReturn ? 'Incluye ida y vuelta.' : 'Solo ida programada.'}</div>
          </div> : <div className="wizard-triage-grid">
            <div className="callout">Cobertura de evento: la ambulancia se estaciona en el lugar durante el evento.</div>
            <div className="field-row"><label>Tipo de evento</label><input className="form-input" value={draft.eventType} onChange={(event) => onDraftChange({ eventType: event.currentTarget.value })} placeholder="Ej: Partido de fútbol, Concierto, Maratón" /></div>
            <div className="field-row"><label>Inicio del evento</label><input type="datetime-local" className="form-input" value={draft.eventStart} onChange={(event) => onDraftChange({ eventStart: event.currentTarget.value })} /></div>
            <div className="field-row"><label>Duración (horas)</label><input type="number" min="1" step="0.5" className="form-input" value={draft.eventHours} onChange={(event) => onDraftChange({ eventHours: event.currentTarget.value })} placeholder="Ej: 3" /></div>
            <div className="field-row"><label>Nivel de triage</label>
              <div className="triage-color-row">{TRIAGE_COLORS.map(({ level, color }) => (
                <button key={level} className={draft.triageLevel === level ? 'triage-tag active' : 'triage-tag'} style={{ borderColor: color, backgroundColor: draft.triageLevel === level ? color : 'transparent', color: draft.triageLevel === level ? '#fff' : color }} onClick={() => onDraftChange({ triageLevel: level })}>{level}</button>
              ))}</div>
            </div>
            <div className="callout">{draft.triageLevel}: {triageLegend[draft.triageLevel]}</div>
            <div className="field-row"><label>Observación</label><textarea className="form-input text-area" value={draft.triageNote} onChange={(event) => onDraftChange({ triageNote: event.currentTarget.value })} /></div>
          </div>}
        </div>
      </div>}
      {step === 5 && <div className="wizard-grid">
        <div className="card panel wizard-panel"><div className="subtle-label">Revisión</div><div className="preview-box review-box">
          <div className="preview-row"><span>Paciente</span><strong>{draft.fullName || 'Pendiente'}</strong></div><div className="preview-row"><span>DNI</span><strong>{draft.dni || 'Pendiente'}</strong></div><div className="preview-row"><span>Obra social</span><strong>{draft.obraSocial || 'Pendiente'}</strong></div><div className="preview-row"><span>Afiliado / plan</span><strong>{draft.afiliado || 'Pendiente'} · {draft.plan || 'Pendiente'}</strong></div><div className="preview-row"><span>Copago</span><strong>${draft.copago || '0'}</strong></div><div className="preview-row"><span>Dirección</span><strong>{draft.address || 'Pendiente'}{draft.crossStreet1 ? ` (entre ${draft.crossStreet1} y ${draft.crossStreet2})` : ''}</strong></div>          <div className="preview-row"><span>Modo</span><strong>{draft.mode}</strong></div><div className="preview-row"><span>Detalle</span><strong>{draft.mode === 'Emergencia' ? `Triage ${draft.triageLevel}` : draft.mode === 'Traslado' ? `Traslado a ${draft.hospital || '—'}` : `Evento: ${draft.eventType || '—'}`}</strong></div>
          {draft.mode === 'Traslado' && <><div className="preview-row"><span>Complejidad</span><strong>{draft.complejidad || '—'}</strong></div><div className="preview-row"><span>Transporte</span><strong>{draft.transportType || (draft.complejidad && draft.complejidad !== 'Común sin médico' ? 'Camilla' : '—')}</strong></div><div className="preview-row"><span>Vuelta</span><strong>{draft.needsReturn ? 'Sí' : 'No'}</strong></div></>}
          {draft.mode === 'Evento' && <><div className="preview-row"><span>Tipo de evento</span><strong>{draft.eventType || '—'}</strong></div><div className="preview-row"><span>Inicio</span><strong>{draft.eventStart || '—'}</strong></div><div className="preview-row"><span>Duración</span><strong>{draft.eventHours ? `${draft.eventHours} hs` : '—'}</strong></div><div className="preview-row"><span>Triage</span><strong>{draft.triageLevel}</strong></div></>}
        </div></div>
        <div className="card panel wizard-panel"><div className="subtle-label">Confirmación</div><div className="callout">{selectedPatient ? 'Paciente registrado: se guarda el caso.' : 'Paciente nuevo: se da de alta y se guarda el caso.'}</div>{saveError && <div className="callout" style={{ borderColor: '#e74c3c', color: '#c0392b' }}>{saveError}</div>}<div className="button-row"><button className="action primary" onClick={onSave} disabled={saving}>{saving ? 'Guardando...' : 'Guardar caso'}</button><button className="action" onClick={() => onStepChange(1)}>Volver a editar</button></div></div>
      </div>}
      {showQuestionnaire && <div className="triage-questionnaire-overlay">
        <div className="triage-questionnaire-modal">
          <div className="section-head"><h3>Cuestionario START de triage</h3><button className="action" onClick={() => setShowQuestionnaire(false)}>Cerrar</button></div>
          <div className="stack">
            <div className="field-row"><label>¿Respira?</label><div className="button-row"><button className={questionnaire.breathing ? 'action primary' : 'action'} onClick={() => setQuestionnaire({ ...questionnaire, breathing: true })}>Sí</button><button className={!questionnaire.breathing ? 'action primary' : 'action'} onClick={() => setQuestionnaire({ ...questionnaire, breathing: false })}>No</button></div></div>
            {!questionnaire.breathing && <div className="field-row"><label>¿Tiene pulso?</label><div className="button-row"><button className={questionnaire.hasPulse ? 'action primary' : 'action'} onClick={() => setQuestionnaire({ ...questionnaire, hasPulse: true })}>Sí</button><button className={!questionnaire.hasPulse ? 'action primary' : 'action'} onClick={() => setQuestionnaire({ ...questionnaire, hasPulse: false })}>No</button></div></div>}
            {questionnaire.breathing && <>
              <div className="field-row"><label>Frecuencia respiratoria (rpm)</label><input className="form-input" type="number" value={questionnaire.respRate ?? ''} onChange={(e) => setQuestionnaire({ ...questionnaire, respRate: e.currentTarget.value ? Number(e.currentTarget.value) : undefined })} /></div>
              <div className="field-row"><label>Llenado capilar (segundos)</label><input className="form-input" type="number" value={questionnaire.capillaryRefill ?? ''} onChange={(e) => setQuestionnaire({ ...questionnaire, capillaryRefill: e.currentTarget.value ? Number(e.currentTarget.value) : undefined })} /></div>
              <div className="field-row"><label>¿Pulso débil?</label><div className="button-row"><button className={questionnaire.weakPulse === true ? 'action primary' : 'action'} onClick={() => setQuestionnaire({ ...questionnaire, weakPulse: true })}>Sí</button><button className={questionnaire.weakPulse === false ? 'action primary' : 'action'} onClick={() => setQuestionnaire({ ...questionnaire, weakPulse: false })}>No</button></div></div>
              <div className="field-row"><label>¿Responde a comandos?</label><div className="button-row"><button className={questionnaire.followsCommands ? 'action primary' : 'action'} onClick={() => setQuestionnaire({ ...questionnaire, followsCommands: true })}>Sí</button><button className={!questionnaire.followsCommands ? 'action primary' : 'action'} onClick={() => setQuestionnaire({ ...questionnaire, followsCommands: false })}>No</button></div></div>
              <div className="field-row"><label>¿Puede caminar?</label><div className="button-row"><button className={questionnaire.canWalk ? 'action primary' : 'action'} onClick={() => setQuestionnaire({ ...questionnaire, canWalk: true })}>Sí</button><button className={!questionnaire.canWalk ? 'action primary' : 'action'} onClick={() => setQuestionnaire({ ...questionnaire, canWalk: false })}>No</button></div></div>
            </>}
          </div>
          <div className="button-row"><button className="action primary" onClick={suggestFromQuestionnaire} disabled={triageLoading}>{triageLoading ? 'Analizando...' : 'Sugerir triage'}</button></div>
        </div>
      </div>}
      {stepError && <div className="callout" style={{ borderColor: '#e74c3c', color: '#c0392b', margin: '0 16px 8px' }}>{stepError}</div>}
      <div className="wizard-footer"><button className="action" onClick={onClose}>Cancelar</button><div className="button-row">{step > 1 && <button className="action" onClick={() => { setStepError(''); onStepChange((step - 1) as LoadStep); }}>Atrás</button>}{step < 5 && <button className="action primary" onClick={advance}>Siguiente</button>}{step === 5 && <button className="action primary" onClick={onSave} disabled={saving}>{saving ? 'Guardando...' : 'Guardar caso'}</button>}</div></div>
    </div>
  </ModalBackdrop>;
}
