import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import type { PersonnelPhoto } from '../../types/personnel';

interface PersonnelPhotoUploadProps {
  value: PersonnelPhoto | null;
  onChange: (photo: PersonnelPhoto | null) => void;
  onBusyChange: (busy: boolean) => void;
}

export function PersonnelPhotoUpload({ value, onChange, onBusyChange }: PersonnelPhotoUploadProps) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const request = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => { request.current += 1; }, []);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    event.currentTarget.value = '';
    const requestId = ++request.current;
    onChange(null);
    setError('');
    setBusy(true);
    onBusyChange(true);
    let url = '';
    try {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Usá una imagen JPG, PNG o WebP.');
      if (file.size > 5 * 1024 * 1024) throw new Error('La foto no debe superar los 5 MB.');
      url = URL.createObjectURL(file);
      const image = new Image();
      image.src = url;
      await image.decode();
      const { naturalWidth: width, naturalHeight: height } = image;
      if (width < 480 || height < 480) throw new Error('La foto debe tener al menos 480 × 480 píxeles.');
      if (width > 12000 || height > 12000) throw new Error('La imagen es demasiado grande. Usá una foto de hasta 12.000 píxeles por lado.');
      if (width / height < 0.6 || width / height > 1.6) throw new Error('Usá un retrato individual, sin formato panorámico.');
      const scale = Math.min(1, 1024 / Math.max(width, height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No se pudo procesar la foto. Probá con otra imagen.');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      if (requestId === request.current) onChange({ dataUrl: canvas.toDataURL('image/jpeg', 0.9), width: canvas.width, height: canvas.height, fileName: file.name });
    } catch (cause) {
      if (requestId === request.current) setError(cause instanceof Error && cause.name !== 'EncodingError' ? cause.message : 'El archivo no contiene una imagen válida.');
    } finally {
      if (url) URL.revokeObjectURL(url);
      if (requestId === request.current) { setBusy(false); onBusyChange(false); }
    }
  };

  return <section className="personnel-photo-panel" aria-labelledby="photo-title">
    <h3 id="photo-title">Foto de registro <span aria-hidden="true">*</span></h3>
    <div className={`personnel-photo-preview${value ? ' has-photo' : ''}`}>
      {value ? <img src={value.dataUrl} alt="Vista previa de la foto de registro" /> : <div><span className="personnel-photo-icon" aria-hidden="true">＋</span><strong>Retrato de frente</strong><small>Un solo rostro · fondo liso</small></div>}
    </div>
    <input id="personnel-photo" ref={inputRef} className="personnel-file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} aria-label="Cargar foto de registro" aria-describedby="photo-guidance" />
    <div className="button-row">
      <button type="button" className="action" onClick={() => inputRef.current?.click()} disabled={busy}>{busy ? 'Procesando…' : value ? 'Cambiar foto' : 'Seleccionar foto'}</button>
      {value && <button type="button" className="action" onClick={() => { onChange(null); setError(''); }}>Quitar</button>}
    </div>
    {value && <small className="personnel-photo-meta">{value.width} × {value.height} px · imagen preparada</small>}
    {error && <p className="personnel-error" role="alert">{error}</p>}
    <ul id="photo-guidance" className="personnel-photo-tips">
      <li>Rostro completo, centrado y mirando a cámara.</li>
      <li>Buena iluminación, sin filtros ni lentes oscuros.</li>
      <li>Sin barbijo ni elementos que tapen la cara.</li>
      <li>JPG, PNG o WebP · hasta 5 MB · mínimo 480 × 480 px.</li>
    </ul>
    <p className="personnel-photo-disclaimer">Se valida formato y resolución, no la presencia ni calidad del rostro. La foto deberá revisarse antes de utilizar un sistema de reconocimiento facial.</p>
  </section>;
}