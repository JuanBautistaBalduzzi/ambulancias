import { useState } from 'react';
import { Modal } from '../components/Modal';
import { PersonnelForm } from '../components/personnel/PersonnelForm';
import { PersonnelTable } from '../components/personnel/PersonnelTable';
import { getPersonnelRole, personnelRoles } from '../types/personnel';
import type { Personnel, PersonnelDraft } from '../types/personnel';

interface PersonalScreenProps { personnel: Personnel[]; onCreate: (draft: PersonnelDraft) => string | null }

export function PersonalScreen({ personnel, onCreate }: PersonalScreenProps) {
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<Personnel | null>(null);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('todos');
  const [success, setSuccess] = useState('');
  const query = search.trim().toLocaleLowerCase('es');
  const filtered = personnel.filter((person) => (role === 'todos' || person.role === role) && `${person.firstName} ${person.lastName} ${person.dni} ${person.email} ${person.license}`.toLocaleLowerCase('es').includes(query));
  const submit = (draft: PersonnelDraft) => {
    const error = onCreate(draft);
    if (!error) { setCreating(false); setSearch(''); setRole('todos'); setSuccess(`${draft.firstName.trim()} ${draft.lastName.trim()} se registró correctamente.`); }
    return error;
  };

  return <section className="page-stack personnel-screen">
    <header className="personnel-heading"><div><span className="eyebrow">Gestión del equipo</span><h1>Personal</h1><p>Una ficha por persona. Su función define la clasificación para facturación.</p></div><button className="action primary" onClick={() => { setCreating(true); setSuccess(''); }}>+ Alta de personal</button></header>
    {success && <div className="callout" role="status">{success}</div>}
    <section className="card panel personnel-list">
      <div className="section-head"><div><h3>Personal registrado <span className="badge blue">{personnel.length}</span></h3><p>Médicos, enfermeros, técnicos, conductores y camilleros.</p></div></div>
      <div className="personnel-filters"><label>Buscar persona<input className="form-input" type="search" placeholder="Nombre, apellido, DNI o email" value={search} onChange={(event) => setSearch(event.target.value)} /></label><label>Filtrar por rol<select className="form-input" value={role} onChange={(event) => setRole(event.target.value)}><option value="todos">Todos los roles</option>{personnelRoles.map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}</select></label><span aria-live="polite">{filtered.length} de {personnel.length} personas</span></div>
      <PersonnelTable personnel={filtered} onSelect={setSelected} filtered={Boolean(query) || role !== 'todos'} />
    </section>
    <Modal open={creating} title="Alta de personal" onClose={() => setCreating(false)}><PersonnelForm onSubmit={submit} onCancel={() => setCreating(false)} /></Modal>
    <Modal open={Boolean(selected)} title="Ficha de personal" onClose={() => setSelected(null)}>{selected && <div className="personnel-detail"><img src={selected.photo.dataUrl} alt={`Foto de ${selected.firstName} ${selected.lastName}`} /><div><span className="pill blue">{getPersonnelRole(selected.role).label}</span><h3>{selected.firstName} {selected.lastName}</h3><dl><dt>DNI</dt><dd>{selected.dni}</dd><dt>Email</dt><dd>{selected.email}</dd><dt>Matrícula profesional</dt><dd>{selected.license || 'No informada / no aplica'}</dd><dt>Concepto para futura facturación</dt><dd>{selected.billingConcept}</dd><dt>Fotografía</dt><dd>{selected.photo.width} × {selected.photo.height} px · pendiente de revisión para uso biométrico</dd></dl></div></div>}</Modal>
  </section>;
}