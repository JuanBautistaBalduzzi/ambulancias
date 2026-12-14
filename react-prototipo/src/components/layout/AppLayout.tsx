import { useState } from 'react';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { CContainer, CHeader, CHeaderBrand, CHeaderNav, CHeaderToggler, CNavItem, CSidebar, CSidebarNav } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilChartLine, cilDollar, cilMedicalCross, cilMenu, cilMoon, cilSun, cilTruck } from '@coreui/icons';
import type { Theme } from '../../domain/types';

const navigation = [
  { path: '/carga', label: 'Carga', icon: cilMedicalCross },
  { path: '/operador', label: 'Operador', icon: cilTruck },
  { path: '/metricas', label: 'Métricas', icon: cilChartLine },
  { path: '/facturacion', label: 'Facturación', icon: cilDollar },
  { path: '/personal', label: 'Personal', icon: cilMedicalCross },
];
export interface HeaderTab { id: string; label: string; active: boolean; onSelect: () => void }
interface AppLayoutProps { theme: Theme; onToggleTheme: () => void; tabs: HeaderTab[]; children: ReactNode }

export function AppLayout({ theme, onToggleTheme, tabs, children }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return <div className="app-shell">
    <CHeader position="sticky" className="app-header">
      <CContainer fluid className="app-header-inner">
        <div className="app-header-start">
          <CHeaderToggler className="sidebar-toggle" aria-label="Mostrar u ocultar menú" onClick={() => setSidebarOpen((current) => !current)}><CIcon icon={cilMenu} width={20} height={20} /></CHeaderToggler>
          <CHeaderBrand className="app-brand">Sistema de Ambulancias</CHeaderBrand>
        </div>
        <CHeaderNav className="app-header-nav">{tabs.map((tab) => <CNavItem key={tab.id}><button type="button" className={`nav-link${tab.active ? ' active' : ''}`} onClick={tab.onSelect} aria-current={tab.active ? 'page' : undefined}>{tab.label}</button></CNavItem>)}</CHeaderNav>
        <button className="theme-toggle" onClick={onToggleTheme}><CIcon icon={theme === 'dark' ? cilMoon : cilSun} width={16} height={16} className="theme-toggle-icon" /> {theme === 'dark' ? 'Dark' : 'Light'}</button>
      </CContainer>
    </CHeader>
    <main className="main-layout">
      <CSidebar position="sticky" visible={sidebarOpen} onVisibleChange={setSidebarOpen} className="app-sidebar">
        <CSidebarNav>{navigation.map((item) => <CNavItem key={item.path}><NavLink to={item.path} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><CIcon customClassName="nav-icon" icon={item.icon} width={16} height={16} /> {item.label}</NavLink></CNavItem>)}</CSidebarNav>
      </CSidebar>
      <section className="route-content">{children}</section>
    </main>
  </div>;
}