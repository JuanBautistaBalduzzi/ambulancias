import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { useAppModel } from './hooks/useAppModel';
import { usePersonnel } from './hooks/usePersonnel';
import { CargaScreen } from './screens/CargaScreen';
import { FacturacionScreen } from './screens/FacturacionScreen';
import { MetricasScreen } from './screens/MetricasScreen';
import { OperadorScreen } from './screens/OperadorScreen';
import { PersonalScreen } from './screens/PersonalScreen';

function App() {
  const { theme, toggleTheme, tabs, dispatch, carga, billing } = useAppModel();
  const { personnel, createPersonnel, updatePersonnel, deletePersonnel } = usePersonnel();
  return (
    <AppLayout theme={theme} onToggleTheme={toggleTheme} tabs={tabs}>
      <Routes>
        <Route path="/carga" element={<CargaScreen model={carga} ambulances={dispatch.ambulances} personnel={personnel} />} />
        <Route path="/operador" element={<OperadorScreen model={dispatch} />} />
        <Route path="/metricas" element={<MetricasScreen ambulances={dispatch.ambulances} />} />
        <Route path="/facturacion" element={<FacturacionScreen model={billing} />} />
        <Route path="/personal" element={<PersonalScreen personnel={personnel} onCreate={createPersonnel} onUpdate={updatePersonnel} onDelete={deletePersonnel} />} />
        <Route path="*" element={<Navigate to="/carga" replace />} />
      </Routes>
    </AppLayout>
  );
}

export default App;
