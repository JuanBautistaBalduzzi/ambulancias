import { toPng } from 'html-to-image';
import type { Ambulance, OperatorIncident } from '../domain/types';

export async function shareCase(incident: OperatorIncident, ambulances: Ambulance[]): Promise<void> {
  const unit = ambulances.find((a) => a.id === incident.ambulance)?.name ?? incident.ambulance;
  const canShareFiles = typeof navigator !== 'undefined' && !!navigator.canShare;
  const waWindow = canShareFiles ? null : window.open('https://web.whatsapp.com/', '_blank');

  const rows: [string, string][] = [
    ['Caso', incident.nro],
    ['Paciente', incident.patient],
    ['DNI', incident.dni || '—'],
    ['Obra social', incident.obraSocial || '—'],
    ['Afiliado', incident.afiliado || '—'],
    ['Plan', incident.plan || '—'],
    ['Copago', `$${incident.copago || '0'}`],
    ['Domicilio', incident.domicilio || '—'],
    ['Zona', `${incident.zone || '—'} · ${incident.barrio || '—'}`],
    ['Triage', incident.triageColor],
    ['Unidad', unit],
    ['Médico', incident.medicoAsignado || '—'],
    ['Despachador', incident.despachador || '—'],
    ['Recepción', incident.horaRecepcion || '—'],
    ['Despacho', incident.horaDespacho || '—'],
    ['Llegada', incident.horaLlegada || '—'],
    ['Finalización', incident.horaFinalizacion || '—'],
    ['Tiempo de atención', incident.tiempoAtencion || '—'],
  ];

  const node = document.createElement('div');
  node.style.cssText = 'width:420px;padding:24px;background:#fff;font-family:system-ui,sans-serif;border-radius:12px;border:1px solid #e5e7eb;';
  node.innerHTML = `
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:16px;border-bottom:2px solid #2563eb;padding-bottom:12px;">
      <span style="font-size:24px;">🚐</span>
      <div><div style="font-size:18px;font-weight:700;color:#1f1f23;">Reporte de Caso ${incident.nro}</div>
      <div style="font-size:13px;color:#6b7280;">${incident.horaRecepcion || '—'}</div></div>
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
    const dataUrl = await toPng(node, { pixelRatio: 2 });
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const file = new File([blob], `caso-${incident.nro}.png`, { type: 'image/png' });

    const textSummary = `Reporte de Caso ${incident.nro}\nPaciente: ${incident.patient}\nUnidad: ${unit}\nEstado: Finalizado`;

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: `Caso ${incident.nro}`, text: textSummary });
    } else {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      } catch {}
      if (!waWindow) window.open('https://web.whatsapp.com/', '_blank');
      alert('La imagen del caso se copió al portapapeles. Pegala en WhatsApp con Ctrl+V (o Cmd+V en Mac).');
    }
  } finally {
    document.body.removeChild(node);
  }
}
