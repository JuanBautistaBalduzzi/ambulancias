interface MapPreviewProps { caption: string; assignment?: boolean }
// Mapa ilustrativo del App activo; no representa geolocalización real.
export function MapPreview({ caption, assignment = false }: MapPreviewProps) {
  return <div className={`big-map${assignment ? ' assignment-map' : ''}`}><div className="map-grid" /><div className="route route-a" /><div className="pin a" /><div className="pin b" /><div className="pin c" />{!assignment && <div className="pin d" />}<div className="map-caption">{caption}</div></div>;
}