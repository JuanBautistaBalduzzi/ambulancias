import { useState } from 'react';
import type { Ambulance, GuardShift } from '../domain/types';
import type { CargaModel } from '../hooks/useCarga';
import { AmbulancePanel } from '../components/carga/AmbulancePanel';
import { GuardTable } from '../components/carga/GuardTable';
import { LoadWizard } from '../components/carga/LoadWizard';
import { Modal } from '../components/Modal';
import { PersonnelPanel } from '../components/carga/PersonnelPanel';
import { RecentCasesTable } from '../components/carga/RecentCasesTable';
import { PageHeader } from '../components/shared/PageHeader';
import type { Personnel } from '../types/personnel';

function groupByDate(shifts: GuardShift[]): Record<string, GuardShift[]> {
  const groups: Record<string, GuardShift[]> = {};
  for (const s of shifts) {
    const key = s.shiftDate ?? 'Sin fecha';
    if (!groups[key]) groups[key] = [];
    groups[key].push(s);
  }
  return groups;
}

export interface CargaScreenProps { model: CargaModel; ambulances: Ambulance[]; personnel: Personnel[] }
export function CargaScreen({ model: m, ambulances, personnel }: CargaScreenProps) {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [shiftModalOpen, setShiftModalOpen] = useState(false);
  const shiftsByDate = groupByDate(m.guardShifts);
  const dates = Object.keys(shiftsByDate).sort((a, b) => b.localeCompare(a));
  const activeDate = selectedDate || dates[0] || '';
  const shiftsForDate = activeDate ? shiftsByDate[activeDate] ?? [] : [];
  const isEditing = !!m.editingShift;

  const setDraftField = (field: string, value: string) => m.setShiftDraft((current) => ({ ...current, [field]: value }));
  const openAddShift = () => { m.cancelEditShift(); setShiftModalOpen(true); };
  const openEditShift = (shift: GuardShift) => { m.startEditShift(shift); setShiftModalOpen(true); };
  const closeShiftModal = () => { setShiftModalOpen(false); m.cancelEditShift(); };
  const saveShift = async () => { if (isEditing) { await m.saveEditShift(); } else { await m.addGuardShift(); } if (!m.guardError) closeShiftModal(); };

  return <section className="page-stack">
    {m.loadTab === 'casos' && <div className="load-cases-layout">
      <PageHeader
        eyebrow="Ingreso de casos"
        title="Carga de incidentes"
        description="Registrá emergencias y traslados, y consultá los últimos casos ingresados."
        actionLabel="Nuevo caso"
        onAction={m.openLoadModal}
      />
      <RecentCasesTable cases={m.recentCases} />
    </div>}
    {m.loadTab === 'guardia' && <div className="guard-load-layout">
      <section className="card panel guard-history-panel">
        <div className="section-head"><h3>Guardias por día</h3><span className="badge ok">{m.guardShifts.length} turnos</span></div>
        <div className="guard-history-layout">
          <div className="guard-date-list">
            {dates.length === 0 && <div className="callout">No hay guardias cargadas.</div>}
            {dates.map((date) => (
              <button key={date} className={date === activeDate ? 'guard-date-item active' : 'guard-date-item'} onClick={() => { setSelectedDate(date); m.cancelEditShift(); }}>
                <strong>{date}</strong>
                <span>{shiftsByDate[date].length} turnos</span>
              </button>
            ))}
          </div>
          <div className="guard-day-detail">
            {activeDate && <>
              <div className="section-head"><h3>{activeDate}</h3><div className="section-head-actions"><span className="badge blue">{shiftsForDate.length} turnos</span><button className="action primary" onClick={openAddShift}>+ Agregar turno</button></div></div>
              {m.guardError && <div className="callout import-error">{m.guardError}</div>}
              <GuardTable shifts={shiftsForDate} timeLabel="Inicio" onEdit={openEditShift} onDelete={m.deleteGuardShift} editingId={m.editingShift?.id} />
            </>}
          </div>
        </div>
      </section>
      <section className="card panel guard-upload-panel">
        <div className="section-head"><div><h3>Carga de guardia</h3><p>Importá la unidad, el ambulanciero y la hora de inicio.</p></div><button className="action" onClick={m.downloadGuardTemplate}>Descargar plantilla</button></div>
        <label className="excel-dropzone"><input type="file" accept=".xlsx,.xls" onChange={m.handleGuardFile} /><strong>{m.guardFileName || 'Seleccionar archivo Excel'}</strong><span>Columnas requeridas: Unidad, Ambulanciero, Hora</span></label>
        {m.guardImportError && <div className="callout import-error">{m.guardImportError}</div>}
        {m.guardPreview.length > 0 && <><div className="section-head"><h3>Vista previa</h3><span className="badge blue">{m.guardPreview.length} filas</span></div><GuardTable shifts={m.guardPreview} /><div className="button-row"><button className="action primary" onClick={m.confirmGuardImport}>Aplicar guardia</button><button className="action" onClick={() => m.setGuardPreview([])}>Descartar</button></div></>}
      </section>
    </div>}
    {m.loadTab === 'recursos' && <div className="load-resources-grid">
      <PersonnelPanel personnel={personnel} />
      <AmbulancePanel ambulances={ambulances} personnel={personnel} draft={m.ambulanceDraft}
        onDraftChange={(patch) => m.setAmbulanceDraft((current) => ({ ...current, ...patch }))}
        onAddAmbulance={m.addAmbulance} />
      {m.ambulanceError && <div className="callout import-error">{m.ambulanceError}</div>}
    </div>}
      {m.loadModalOpen && <LoadWizard step={m.loadStep} draft={m.loadDraft} selectedPatient={m.selectedPatient} matchingPatients={m.matchingPatients} patientSearching={m.patientSearching} saving={m.saving} saveError={m.saveError} selectedSymptoms={m.selectedSymptoms} onSymptomsChange={m.setSelectedSymptoms} onDraftChange={m.updateLoadDraft} onSelectPatient={m.selectPatient} onStepChange={m.handleLoadStepChange} onSave={m.saveNewCase} onClose={() => m.setLoadModalOpen(false)} />}
      <Modal open={shiftModalOpen} title={isEditing ? 'Editar turno' : 'Agregar turno'} onClose={closeShiftModal}>
        <div className="guard-shift-form-modal">
          {m.guardError && <div className="callout import-error">{m.guardError}</div>}
          <div className="wizard-cross-streets">
            <div className="field-row"><label>Unidad</label><select className="form-input" value={m.shiftDraft.ambulanceId} onChange={(e) => setDraftField('ambulanceId', e.currentTarget.value)}><option value="">Seleccionar…</option>{m.catalog.ambulances.map((a) => <option key={a.id} value={a.id} disabled={a.disabled}>{a.unitCode}{a.disabled ? ' (fuera de servicio)' : ''}</option>)}</select></div>
            <div className="field-row"><label>Ambulanciero</label><select className="form-input" value={m.shiftDraft.personnelId} onChange={(e) => setDraftField('personnelId', e.currentTarget.value)}><option value="">Seleccionar…</option>{m.catalog.personnel.map((p) => <option key={p.id} value={p.id}>{p.fullName} ({p.role})</option>)}</select></div>
          </div>
          <div className="wizard-cross-streets">
            <div className="field-row"><label>Inicio</label><input className="form-input" type="time" value={m.shiftDraft.startTime} onChange={(e) => setDraftField('startTime', e.currentTarget.value)} /></div>
            <div className="field-row"><label>Fin</label><input className="form-input" type="time" value={m.shiftDraft.endTime} onChange={(e) => setDraftField('endTime', e.currentTarget.value)} /></div>
          </div>
          <div className="wizard-cross-streets">
            <div className="field-row"><label>Día inicio</label><input className="form-input" type="date" value={m.shiftDraft.shiftDate} onChange={(e) => setDraftField('shiftDate', e.currentTarget.value)} /></div>
            <div className="field-row"><label>Día fin</label><input className="form-input" type="date" value={m.shiftDraft.endDate} onChange={(e) => setDraftField('endDate', e.currentTarget.value)} /></div>
          </div>
          <div className="button-row">
            <button className="action primary" onClick={saveShift}>{isEditing ? 'Guardar cambios' : 'Agregar turno'}</button>
            <button className="action" onClick={closeShiftModal}>Cancelar</button>
          </div>
        </div>
      </Modal>
  </section>;
}
