import { getPersonnelRole } from '../../types/personnel';
import type { Personnel } from '../../types/personnel';

interface PersonnelTableProps { personnel: Personnel[]; onSelect: (person: Personnel) => void; onEdit?: (person: Personnel) => void; onDelete?: (person: Personnel) => void; filtered: boolean }

export function PersonnelTable({ personnel, onSelect, onEdit, onDelete, filtered }: PersonnelTableProps) {
  if (!personnel.length) return <div className="personnel-empty"><span className="subtle-label">Equipo de atención y traslado</span><h3>{filtered ? 'No hay coincidencias' : 'Tu equipo comienza acá'}</h3><p>{filtered ? 'Probá con otro nombre, DNI o rol.' : 'Registrá al personal y su función para identificar la dotación y clasificar su futura facturación.'}</p></div>;
  return <div className="personnel-table-scroll"><table className="personnel-table"><thead><tr><th scope="col">Persona</th><th scope="col">DNI</th><th scope="col">Rol</th><th scope="col">Matrícula</th><th scope="col">Concepto de facturación</th><th scope="col"><span className="personnel-sr-only">Acciones</span></th></tr></thead><tbody>
    {personnel.map((person) => <tr key={person.id}>
      <td><div className="personnel-identity"><img src={person.photo.dataUrl} alt="" /><span><strong>{person.firstName} {person.lastName}</strong><small>{person.email}</small></span></div></td>
      <td>{person.dni}</td><td><span className="pill blue">{getPersonnelRole(person.role).label}</span></td><td>{person.license || 'No informada / no aplica'}</td><td>{person.billingConcept}</td>
      <td className="personnel-actions"><button className="action small" onClick={() => onSelect(person)} aria-label={`Ver ficha de ${person.firstName} ${person.lastName}`}>Ver</button>{onEdit && <button className="action small" onClick={() => onEdit(person)}>Editar</button>}{onDelete && <button className="action small danger" onClick={() => onDelete(person)}>Borrar</button>}</td>
    </tr>)}
  </tbody></table></div>;
}