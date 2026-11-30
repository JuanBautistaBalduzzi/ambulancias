import type { Ambulance } from '../domain/types';
import type { CargaModel } from '../hooks/useCarga';
import { AmbulancePanel } from '../components/carga/AmbulancePanel';
import { GuardTable } from '../components/carga/GuardTable';
import { LoadWizard } from '../components/carga/LoadWizard';
import { PersonnelPanel } from '../components/carga/PersonnelPanel';
import { RecentCasesTable } from '../components/carga/RecentCasesTable';
import { PageHeader } from '../components/shared/PageHeader';
import type { Personnel } from '../types/personnel';

export interface CargaScreenProps { model: CargaModel; ambulances: Ambulance[]; personnel: Personnel[] }
export function CargaScreen({ model: m, ambulances, personnel }: CargaScreenProps) {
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
      <section className="card panel guard-upload-panel">
        <div className="section-head"><div><h3>Carga de guardia</h3><p>Importá la unidad, el ambulanciero y la hora de inicio.</p></div><button className="action" onClick={m.downloadGuardTemplate}>Descargar plantilla</button></div>
        <label className="excel-dropzone"><input type="file" accept=".xlsx,.xls" onChange={m.handleGuardFile} /><strong>{m.guardFileName || 'Seleccionar archivo Excel'}</strong><span>Columnas requeridas: Unidad, Ambulanciero, Hora</span></label>
        {m.guardImportError && <div className="callout import-error">{m.guardImportError}</div>}
        {m.guardPreview.length > 0 && <><div className="section-head"><h3>Vista previa</h3><span className="badge blue">{m.guardPreview.length} filas</span></div><GuardTable shifts={m.guardPreview} /><div className="button-row"><button className="action primary" onClick={m.confirmGuardImport}>Aplicar guardia</button><button className="action" onClick={() => m.setGuardPreview([])}>Descartar</button></div></>}
      </section>
      <section className="card panel"><div className="section-head"><h3>Guardia vigente</h3><span className="badge ok">{m.guardShifts.length} unidades</span></div><GuardTable shifts={m.guardShifts} timeLabel="Ingreso" /></section>
    </div>}
    {m.loadTab === 'recursos' && <div className="load-resources-grid">
      <PersonnelPanel personnel={personnel} />
      <AmbulancePanel ambulances={ambulances} personnel={personnel} draft={m.ambulanceDraft}
        onDraftChange={(patch) => m.setAmbulanceDraft((current) => ({ ...current, ...patch }))}
        onAddAmbulance={m.addAmbulance} />
      {m.ambulanceError && <div className="callout import-error">{m.ambulanceError}</div>}
    </div>}
      {m.loadModalOpen && <LoadWizard step={m.loadStep} draft={m.loadDraft} selectedPatient={m.selectedPatient} matchingPatients={m.matchingPatients} patientSearching={m.patientSearching} saving={m.saving} saveError={m.saveError} selectedSymptoms={m.selectedSymptoms} onSymptomsChange={m.setSelectedSymptoms} onDraftChange={m.updateLoadDraft} onSelectPatient={m.selectPatient} onStepChange={m.handleLoadStepChange} onSave={m.saveNewCase} onClose={() => m.setLoadModalOpen(false)} />}
  </section>;
}
