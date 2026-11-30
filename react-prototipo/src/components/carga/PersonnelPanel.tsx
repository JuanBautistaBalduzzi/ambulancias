import { Link } from 'react-router-dom';
import { getPersonnelRole, type Personnel } from '../../types/personnel';

export interface PersonnelPanelProps {
  personnel: Personnel[];
}

export function PersonnelPanel({ personnel }: PersonnelPanelProps) {
  return <section className="card panel resource-load-panel">
    <div className="section-head"><h3>Personal registrado</h3><span className="badge">{personnel.length} personas</span></div>
    <p>Gestioná las fichas y los roles desde un único módulo.</p>
    <Link className="action primary" to="/personal">Gestionar personal</Link>
    <div className="resource-record-list">
      {personnel.map((member) => <div className="resource-record" key={member.id}>
        <span><strong>{member.firstName} {member.lastName}</strong><small>{member.dni} · {getPersonnelRole(member.role).label}{member.license ? ` · ${member.license}` : ''}</small></span>
        <span className="pill ok">Registrado</span>
      </div>)}
      {!personnel.length && <p>Todavía no hay personal registrado en esta sesión.</p>}
    </div>
  </section>;
}