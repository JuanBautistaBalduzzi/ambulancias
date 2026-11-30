import type { DispatchModel } from '../../hooks/useDispatch';

type IncidentFiltersProps = Pick<DispatchModel, 'operatorFilters' | 'setOperatorFilters' | 'incidentSearch' | 'setIncidentSearch'>;
const filters = [
  { key: 'zone', label: 'Zona', all: 'Todas', options: ['Norte', 'Centro', 'Sur', 'Oeste'] },
  { key: 'category', label: 'Categoría', all: 'Todas', options: ['Emergencia', 'Traslado', 'Programado'] },
  { key: 'maxDelay', label: 'Demora', all: 'Todos', options: ['10', '20', '30'] },
  { key: 'triage', label: 'Triage', all: 'Todos', options: ['Rojo fuerte', 'Rojo suave', 'Violeta', 'Amarillo', 'Celeste', 'Verde', 'Negro'] },
] as const;
export function IncidentFilters({ operatorFilters, setOperatorFilters, incidentSearch, setIncidentSearch }: IncidentFiltersProps) {
  return <div className="filter-bar">
    {filters.map((filter) => <select key={filter.key} aria-label={filter.label} className="form-input compact-select" value={operatorFilters[filter.key]}
      onChange={(event) => {
        const value = event.currentTarget.value;
        setOperatorFilters((current) => ({ ...current, [filter.key]: value }));
      }}>
      <option value={filter.all}>{filter.label}</option>
      {filter.options.map((value) => <option key={value} value={value}>{filter.key === 'maxDelay' ? `Hasta ${value}m` : value}</option>)}
    </select>)}
    <input className="form-input compact-input search-input" value={incidentSearch} onChange={(event) => setIncidentSearch(event.currentTarget.value)} placeholder="Buscar incidente (nro, motivo, domicilio, obra social...)" />
  </div>;
}