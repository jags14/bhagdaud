import { useEffect, useRef } from 'react';

function loadLeaflet() {
  if (window.L) {
    return Promise.resolve(window.L);
  }

  const existing = document.querySelector('script[src*="leaflet"]');
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener('load', () => resolve(window.L), { once: true });
      existing.addEventListener('error', () => reject(new Error('Could not load map')), {
        once: true,
      });
    });
  }

  return new Promise((resolve, reject) => {
    if (!document.querySelector('link[href*="leaflet"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.onload = () => resolve(window.L);
    script.onerror = () => reject(new Error('Could not load map'));
    document.body.appendChild(script);
  });
}

function drawRoute(map, line, marker, points, follow) {
  const latlngs = points.map((point) => [point.lat, point.lng]);
  line.setLatLngs(latlngs);

  if (latlngs.length === 0) {
    return;
  }

  const last = latlngs[latlngs.length - 1];
  marker.setLatLng(last);
  if (!map.hasLayer(marker)) {
    marker.addTo(map);
  }

  if (follow) {
    map.setView(last, Math.max(map.getZoom(), 16), { animate: true });
    return;
  }

  if (latlngs.length === 1) {
    map.setView(last, 16);
  } else {
    map.fitBounds(line.getBounds(), { padding: [24, 24], maxZoom: 16 });
  }
}

export default function RouteMap({ points, follow = false, className = '' }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const lineRef = useRef(null);
  const markerRef = useRef(null);
  const pointsRef = useRef(points);
  const followRef = useRef(follow);

  pointsRef.current = points;
  followRef.current = follow;

  useEffect(() => {
    let cancelled = false;

    async function setup() {
      const L = await loadLeaflet();
      if (cancelled || !containerRef.current || mapRef.current) {
        return;
      }

      const map = L.map(containerRef.current, {
        zoomControl: true,
        attributionControl: true,
      }).setView([20.5937, 78.9629], 5);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap',
      }).addTo(map);

      const line = L.polyline([], {
        color: '#ff6b35',
        weight: 4,
        opacity: 0.95,
      }).addTo(map);

      const marker = L.circleMarker([20.5937, 78.9629], {
        radius: 6,
        color: '#2dd4bf',
        fillColor: '#2dd4bf',
        fillOpacity: 1,
        weight: 2,
      });

      mapRef.current = map;
      lineRef.current = line;
      markerRef.current = marker;
      requestAnimationFrame(() => {
        map.invalidateSize();
        drawRoute(map, line, marker, pointsRef.current, followRef.current);
      });
    }

    setup().catch(() => {});

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        lineRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !lineRef.current || !markerRef.current) {
      return;
    }
    drawRoute(mapRef.current, lineRef.current, markerRef.current, points, follow);
  }, [points, follow]);

  return <div ref={containerRef} className={`route-map ${className}`.trim()} />;
}
