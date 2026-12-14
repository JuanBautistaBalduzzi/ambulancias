import { toPng } from 'html-to-image';
import type { Ambulance, OperatorIncident } from '../domain/types';

function formatTime(iso: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(iso: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function durationMin(from: string, to: string): string {
  if (!from || !to) return '—';
  const min = Math.round((new Date(to).getTime() - new Date(from).getTime()) / 60000);
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)}h ${min % 60}m`;
}

export async function shareCase(incident: OperatorIncident, ambulances: Ambulance[]): Promise<void> {
  const unit = ambulances.find((a) => a.id === incident.ambulance)?.name ?? incident.ambulance;

  const rows: [string, string][] = [
    ['Caso', incident.nro],
    ['Paciente', incident.patient],

    ['Domicilio', incident.domicilio],
    ['Zona', `${incident.zone} · ${incident.barrio}`],
    ['Triage', incident.triageColor],
    ['Unidad', unit],
    ['Médico', incident.medicoAsignado || '—'],
    ['Despachador', incident.despachador || '—'],
    ['Hora de recepción', formatTime(incident.horaRecepcion)],
    ['Hora de despacho', formatTime(incident.horaDespacho)],
    ['Hora de llegada', formatTime(incident.horaLlegada)],
    ['Hora de finalización', formatTime(incident.horaFinalizacion)],
    ['Tiempo total', durationMin(incident.horaRecepcion, incident.horaFinalizacion)],
  ];

  const node = document.createElement('div');
  node.style.cssText = 'width:420px;padding:24px;background:#fff;font-family:system-ui,sans-serif;border-radius:12px;border:1px solid #e5e7eb;';
  node.innerHTML = `
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:16px;border-bottom:2px solid #2563eb;padding-bottom:12px;">
      <span style="font-size:24px;">🚐</span>
      <div><div style="font-size:18px;font-weight:700;color:#1f1f23;">Reporte de Caso</div>
      <div style="font-size:13px;color:#6b7280;">${formatDate(incident.horaRecepcion)}</div></div>
    </div>
    ${rows.map(([label, value]) => `
      <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f3f4f6;">
        <span style="color:#6b7280;font-size:13px;">${label}</span>
        <span style="font-weight:600;color:#1f1f23;font-size:13px;text-align:right;">${value}</span>
      </div>`).join('')}
    <div style="margin-top:16px;font-size:11px;color:#9ca3af;text-align:center;">Generado por Sistema de Ambulancias</div>
  `;
  document.body.appendChild(node);

  try {
    const blob = await toPng(node, { pixelRatio: 2 });
    const res = await fetch(blob);
    const file = new File([await res.blob()], `caso-${incident.nro}.png`, { type: 'image/png' });

    const textSummary = `Reporte de Caso ${incident.nro}\nPaciente: ${incident.patient}\nUnidad: ${unit}\nEstado: Finalizado`;

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: `Caso ${incident.nro}`, text: textSummary });
    } else {
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = `caso-${incident.nro}.png`;
      a.click();
      URL.revokeObjectURL(url);
      window.open(`https://wa.me/?text=${encodeURIComponent(textSummary)}`, '_blank');
    }
  } finally {
    document.body.removeChild(node);
  }
}