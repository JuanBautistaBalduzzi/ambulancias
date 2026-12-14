import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { fetchRoute, geocode, ambulanceColor, type RouteResult } from '../../api/mapUtils';
import type { UnitPositionResponse } from '../../api/client';

const incidentIcon = L.divIcon({
  className: 'incident-marker',
  html: '<div class="map-pin incident-pin">🏥</div>',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

function makeAmbulanceIcon(color: string, selected: boolean): L.DivIcon {
  const size = selected ? 36 : 32;
  return L.divIcon({
    className: selected ? 'ambulance-marker selected' : 'ambulance-marker',
    html: `<div class="map-pin ambulance-pin" style="background:${color}">${selected ? '★' : '🚐'}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function FitBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  const prevCountRef = useRef<number | null>(null);
  useEffect(() => {
    const count = positions.length;
    if (prevCountRef.current !== null && count === prevCountRef.current) return;
    prevCountRef.current = count;
    if (count >= 2) {
      const bounds = L.latLngBounds(positions.map(([lat, lng]) => L.latLng(lat, lng)));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
    } else if (count === 1) {
      map.setView(positions[0], 14);
    }
  }, [positions, map]);
  return null;
}

export interface LiveMapProps {
  ambulancePositions: UnitPositionResponse[];
  incidentLat?: number;
  incidentLng?: number;
  incidentAddress?: string;
  selectedAmbulanceId?: number;
  onEtaChange?: (etaMin: number | null, distanceKm: number | null) => void;
  className?: string;
}

export function LiveMap({
  ambulancePositions,
  incidentLat,
  incidentLng,
  incidentAddress,
  selectedAmbulanceId,
  onEtaChange,
  className,
}: LiveMapProps) {
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [resolvedLat, setResolvedLat] = useState<number | undefined>(incidentLat);
  const [resolvedLng, setResolvedLng] = useState<number | undefined>(incidentLng);
  const onEtaRef = useRef(onEtaChange);
  onEtaRef.current = onEtaChange;

  useEffect(() => {
    if (incidentLat != null && incidentLng != null) {
      setResolvedLat(incidentLat);
      setResolvedLng(incidentLng);
    } else if (incidentAddress) {
      geocode(incidentAddress).then((result) => {
        if (result) {
          setResolvedLat(result.lat);
          setResolvedLng(result.lng);
        }
      });
    }
  }, [incidentLat, incidentLng, incidentAddress]);

  useEffect(() => {
    if (!selectedAmbulanceId || resolvedLat == null || resolvedLng == null) {
      setRoute(null);
      onEtaRef.current?.(null, null);
      return;
    }
    const ambulance = ambulancePositions.find((a) => a.ambulanceId === selectedAmbulanceId);
    if (!ambulance) {
      setRoute(null);
      onEtaRef.current?.(null, null);
      return;
    }
    let cancelled = false;
    fetchRoute(ambulance.latitude, ambulance.longitude, resolvedLat, resolvedLng).then((r) => {
      if (cancelled) return;
      setRoute(r);
      onEtaRef.current?.(r?.durationMin ?? null, r?.distanceKm ?? null);
    });
    return () => { cancelled = true; };
  }, [selectedAmbulanceId, resolvedLat, resolvedLng, ambulancePositions]);

  const allPoints: [number, number][] = [];
  if (resolvedLat != null && resolvedLng != null) allPoints.push([resolvedLat, resolvedLng]);
  if (route) allPoints.push(...route.coordinates);
  ambulancePositions.forEach((a) => allPoints.push([a.latitude, a.longitude]));

  const center: [number, number] = resolvedLat != null && resolvedLng != null
    ? [resolvedLat, resolvedLng]
    : ambulancePositions.length > 0
      ? [ambulancePositions[0].latitude, ambulancePositions[0].longitude]
      : [-34.6, -58.4];

  return (
    <div className={className ?? 'live-map-container'}>
      <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap'
        />
        {resolvedLat != null && resolvedLng != null && (
          <Marker position={[resolvedLat, resolvedLng]} icon={incidentIcon}>
            <Popup><strong>Incidente</strong></Popup>
          </Marker>
        )}
        {ambulancePositions.map((a) => (
          <Marker
            key={a.ambulanceId}
            position={[a.latitude, a.longitude]}
            icon={makeAmbulanceIcon(ambulanceColor(a.ambulanceId), a.ambulanceId === selectedAmbulanceId)}
          >
            <Popup>
              <strong style={{ color: ambulanceColor(a.ambulanceId) }}>{a.unitCode}</strong> — {a.state}
              {a.etaMinutes != null && <><br />ETA: {a.etaMinutes} min</>}
              {a.queueDepth > 0 && <><br />Cola: {a.queueDepth}</>}
              {a.stale && <><br /><em>Posición desactualizada</em></>}
            </Popup>
          </Marker>
        ))}
        {route && (
          <Polyline positions={route.coordinates} color="#2563eb" weight={4} opacity={0.7} />
        )}
        <FitBounds positions={allPoints} />
      </MapContainer>
      {route && (
        <div className="map-route-info">
          📏 {route.distanceKm.toFixed(1)} km · ⏱ {route.durationMin} min
        </div>
      )}
    </div>
  );
}
