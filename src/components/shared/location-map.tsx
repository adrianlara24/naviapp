import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";

interface LocationMapProps {
  latitude: number;
  longitude: number;
  storeName: string;
}

export function LocationMap({
  latitude,
  longitude,
  storeName,
}: LocationMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Importar Leaflet dinámicamente
    import("leaflet").then((L) => {
      if (!mapRef.current) return;

      // Crear el mapa
      const map = L.map(mapRef.current).setView([latitude, longitude], 16);

      // Agregar tiles de OpenStreetMap
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      // Crear ícono personalizado
      const icon = L.divIcon({
        html: `<div style="
          background: #2563eb;
          width: 32px;
          height: 32px;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 3px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        "></div>`,
        className: "",
        iconSize: [32, 32],
        iconAnchor: [16, 32],
      });

      // Agregar marcador
      L.marker([latitude, longitude], { icon })
        .addTo(map)
        .bindPopup(storeName);

      mapInstanceRef.current = map;
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [latitude, longitude, storeName]);

  return <div ref={mapRef} className="h-full w-full" />;
}
