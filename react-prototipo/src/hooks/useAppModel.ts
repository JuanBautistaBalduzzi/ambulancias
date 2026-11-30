import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import type { HeaderTab } from '../components/layout/AppLayout';
import { useBilling } from './useBilling';
import { useCarga } from './useCarga';
import { useDispatch } from './useDispatch';
import { useMetrics } from './useMetrics';
import { useTheme } from './useTheme';

function makeTabs<T extends string>(items: ReadonlyArray<readonly [T, string]>, active: T, onSelect: (value: T) => void): HeaderTab[] {
  return items.map(([id, label]) => ({ id, label, active: id === active, onSelect: () => onSelect(id) }));
}

// Los modelos viven sobre Routes: cambiar de pantalla no destruye datos ni filtros.
export function useAppModel() {
  const { theme, toggleTheme } = useTheme();
  const dispatch = useDispatch();
  const carga = useCarga(dispatch);
  const billing = useBilling();
  const metrics = useMetrics(dispatch.ambulances, theme);
  const location = useLocation();
  const { setLoadModalOpen } = carga;
  const { setGenerationOpen } = billing;
  const { closeCaseModal } = dispatch;

  useEffect(() => {
    setLoadModalOpen(false);
    setGenerationOpen(false);
    closeCaseModal();
  }, [location.key, location.pathname, setLoadModalOpen, setGenerationOpen, closeCaseModal]);

  let tabs: HeaderTab[] = [];
  switch (location.pathname.replace(/\/+$/, '')) {
    case '/carga':
      tabs = makeTabs([['casos', 'Casos'], ['guardia', 'Carga de guardia'], ['recursos', 'Recursos']], carga.loadTab, carga.setLoadTab);
      break;
    case '/operador':
      tabs = makeTabs([['incidentes', 'Incidentes'], ['monitoreo', 'Monitoreo'], ['recursos', 'Recursos']], dispatch.operatorTab, dispatch.setOperatorTab);
      break;
    case '/metricas':
      tabs = makeTabs([['operacion', 'Operación'], ['ambulancias', 'Por ambulancia']], metrics.metricsTab, metrics.setMetricsTab);
      break;
    case '/facturacion':
      tabs = makeTabs([['generacion', 'Generación'], ['historicos', 'Históricos'], ['catalogo', 'Catálogo']], billing.billingTab, billing.setBillingTab);
      break;
  }
  return { theme, toggleTheme, tabs, dispatch, carga, billing, metrics };
}