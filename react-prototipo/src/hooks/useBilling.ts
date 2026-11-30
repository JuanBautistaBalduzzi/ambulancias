import { useState } from 'react';
import { billingGenerationSeed, catalogSeed, invoiceHistorySeed, liquidationHistorySeed } from '../data/billing';
import type { BillingTab, CatalogDraft, CatalogRow, InvoiceRecord } from '../domain/types';

export function useBilling() {
  const [billingTab, setBillingTab] = useState<BillingTab>('generacion');
  const [generationOpen, setGenerationOpen] = useState(false);
  const [generationStart, setGenerationStart] = useState('');
  const [generationEnd, setGenerationEnd] = useState('');
  const [invoiceHistory, setInvoiceHistory] = useState<InvoiceRecord[]>(invoiceHistorySeed);
  const [catalogRows, setCatalogRows] = useState<CatalogRow[]>(catalogSeed);
  const [catalogDraft, setCatalogDraft] = useState<CatalogDraft>({ type: 'Emergencia', provider: 'General', concept: '', price: '' });
  const confirmGeneration = () => {
    const generated: InvoiceRecord = {
      id: `FAC-${Math.floor(Date.now() / 1000).toString().slice(-4)}`,
      period: `${generationStart || 'Inicio pendiente'} - ${generationEnd || 'Fin pendiente'}`,
      provider: 'PAMI / Consolidadas', services: billingGenerationSeed.length, total: '$594.000', state: 'Confirmada',
    };
    setInvoiceHistory((current) => [generated, ...current]); setGenerationOpen(false);
  };
  const addCatalogRow = () => {
    if (!catalogDraft.concept.trim() || !catalogDraft.price.trim()) return;
    setCatalogRows((current) => [{ id: `CAT-${Math.floor(Date.now() / 1000).toString().slice(-4)}`, ...catalogDraft }, ...current]);
    setCatalogDraft({ type: 'Emergencia', provider: 'General', concept: '', price: '' });
  };
  return {
    billingTab, setBillingTab, generationOpen, setGenerationOpen, generationStart, setGenerationStart,
    generationEnd, setGenerationEnd, generationRows: billingGenerationSeed, invoiceHistory,
    liquidationHistory: liquidationHistorySeed, catalogRows, catalogDraft, setCatalogDraft,
    openGenerationModal: () => setGenerationOpen(true), confirmGeneration, addCatalogRow,
  };
}
export type BillingModel = ReturnType<typeof useBilling>;