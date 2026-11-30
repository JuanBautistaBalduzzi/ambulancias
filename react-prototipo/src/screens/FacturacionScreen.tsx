import type { BillingModel } from '../hooks/useBilling';
import { CatalogPanel } from '../components/billing/CatalogPanel';
import { GenerationModal } from '../components/billing/GenerationModal';
import { HistoryTable } from '../components/billing/HistoryTable';
import { InvoiceTable } from '../components/billing/InvoiceTable';
import { PeriodFields } from '../components/billing/PeriodFields';

export interface FacturacionScreenProps { model: BillingModel }
export function FacturacionScreen({ model: m }: FacturacionScreenProps) {
  return <section className="page-stack">
    {m.billingTab === 'generacion' && <div className="card panel">
      <div className="section-head"><h3>Generación</h3><button className="action primary" onClick={m.openGenerationModal}>Generar por período</button></div>
      <PeriodFields compact start={m.generationStart} end={m.generationEnd} onStartChange={m.setGenerationStart} onEndChange={m.setGenerationEnd} />
      <InvoiceTable rows={m.generationRows} />
    </div>}
    {m.billingTab === 'historicos' && <div className="card panel">
      <div className="section-head"><h3>Históricos de facturas y liquidaciones</h3><span className="badge blue">Filtros</span></div>
      <div className="filter-bar">
        <select className="form-input compact-select"><option>Período</option><option>Julio 2026</option><option>Junio 2026</option></select>
        <select className="form-input compact-select"><option>Prestador</option><option>PAMI</option><option>OSDE</option><option>Swiss Medical</option></select>
        <select className="form-input compact-select"><option>Mes</option><option>Julio</option><option>Junio</option></select>
      </div>
      <div className="history-grid"><HistoryTable title="Facturas" rows={m.invoiceHistory} statusClass="ok" /><HistoryTable title="Liquidaciones" rows={m.liquidationHistory} statusClass="blue" /></div>
    </div>}
    {m.billingTab === 'catalogo' && <CatalogPanel rows={m.catalogRows} draft={m.catalogDraft}
      onDraftChange={(patch) => m.setCatalogDraft((current) => ({ ...current, ...patch }))}
      onAddRow={m.addCatalogRow} />}
    {m.generationOpen && <GenerationModal start={m.generationStart} end={m.generationEnd} rows={m.generationRows} onStartChange={m.setGenerationStart} onEndChange={m.setGenerationEnd} onConfirm={m.confirmGeneration} onClose={() => m.setGenerationOpen(false)} />}
  </section>;
}
