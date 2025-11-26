'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

// Leaflet CSSをhead要素に追加
if (typeof window !== 'undefined') {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
  link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
  link.crossOrigin = '';
  if (!document.querySelector('link[href*="leaflet.css"]')) {
    document.head.appendChild(link);
  }
  
  // Custom marker styles
  const style = document.createElement('style');
  style.textContent = '.custom-marker { background: transparent; border: none; }';
  if (!document.querySelector('style[data-leaflet-custom]')) {
    style.setAttribute('data-leaflet-custom', 'true');
    document.head.appendChild(style);
  }
}

interface MapProps {
  restaurantAddress?: string;
  deliveryAddress?: string;
  restaurantName?: string;
  showRoute?: boolean;
  height?: string;
}

// 東京のデフォルト座標
const TOKYO_CENTER = { lat: 35.6762, lng: 139.6503 };

// 住所から座標を取得（OpenStreetMap Nominatim API）
async function geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
    );
    const data = await response.json();
    if (data && data.length > 0) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    }
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}

// サンプル座標（デモ用）
function getRandomTokyoLocation(base: { lat: number; lng: number }, offset: number = 0.02) {
  return {
    lat: base.lat + (Math.random() - 0.5) * offset,
    lng: base.lng + (Math.random() - 0.5) * offset,
  };
}

function MapComponent({ restaurantAddress, deliveryAddress, restaurantName, showRoute = true, height = '300px' }: MapProps) {
  const [isClient, setIsClient] = useState(false);
  const [restaurantCoords, setRestaurantCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [deliveryCoords, setDeliveryCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [MapContainer, setMapContainer] = useState<any>(null);
  const [TileLayer, setTileLayer] = useState<any>(null);
  const [Marker, setMarker] = useState<any>(null);
  const [Popup, setPopup] = useState<any>(null);
  const [Polyline, setPolyline] = useState<any>(null);
  const [L, setL] = useState<any>(null);

  useEffect(() => {
    setIsClient(true);
    
    // Dynamic import of react-leaflet components
    import('react-leaflet').then((mod) => {
      setMapContainer(() => mod.MapContainer);
      setTileLayer(() => mod.TileLayer);
      setMarker(() => mod.Marker);
      setPopup(() => mod.Popup);
      setPolyline(() => mod.Polyline);
    });

    import('leaflet').then((leaflet) => {
      setL(leaflet.default);
    });
  }, []);

  useEffect(() => {
    if (!isClient) return;

    // ジオコーディングまたはデモ座標を設定
    const loadCoordinates = async () => {
      if (restaurantAddress) {
        const coords = await geocodeAddress(restaurantAddress);
        if (coords) {
          setRestaurantCoords(coords);
        } else {
          // デモ用のランダム座標
          setRestaurantCoords(getRandomTokyoLocation(TOKYO_CENTER, 0.01));
        }
      } else {
        setRestaurantCoords(getRandomTokyoLocation(TOKYO_CENTER, 0.01));
      }

      if (deliveryAddress) {
        const coords = await geocodeAddress(deliveryAddress);
        if (coords) {
          setDeliveryCoords(coords);
        } else {
          // デモ用のランダム座標
          setDeliveryCoords(getRandomTokyoLocation(TOKYO_CENTER, 0.02));
        }
      } else {
        setDeliveryCoords(getRandomTokyoLocation(TOKYO_CENTER, 0.02));
      }
    };

    loadCoordinates();
  }, [isClient, restaurantAddress, deliveryAddress]);

  if (!isClient || !MapContainer || !TileLayer || !Marker || !Popup || !L) {
    return (
      <div style={{ height }} className="bg-gray-200 rounded-lg flex items-center justify-center">
        <div className="text-gray-500">地図を読み込み中...</div>
      </div>
    );
  }

  // カスタムアイコン
  const restaurantIcon = L.divIcon({
    html: '<div style="font-size: 24px;">🏪</div>',
    className: 'custom-marker',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

  const deliveryIcon = L.divIcon({
    html: '<div style="font-size: 24px;">📍</div>',
    className: 'custom-marker',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

  const center = restaurantCoords || TOKYO_CENTER;

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={14}
      style={{ height, width: '100%', borderRadius: '0.5rem' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {restaurantCoords && (
        <Marker position={[restaurantCoords.lat, restaurantCoords.lng]} icon={restaurantIcon}>
          <Popup>
            <div className="font-semibold">🏪 {restaurantName || 'レストラン'}</div>
            <div className="text-sm text-gray-600">{restaurantAddress}</div>
          </Popup>
        </Marker>
      )}

      {deliveryCoords && (
        <Marker position={[deliveryCoords.lat, deliveryCoords.lng]} icon={deliveryIcon}>
          <Popup>
            <div className="font-semibold">📍 配達先</div>
            <div className="text-sm text-gray-600">{deliveryAddress}</div>
          </Popup>
        </Marker>
      )}

      {showRoute && restaurantCoords && deliveryCoords && Polyline && (
        <Polyline
          positions={[
            [restaurantCoords.lat, restaurantCoords.lng],
            [deliveryCoords.lat, deliveryCoords.lng],
          ]}
          color="#06c167"
          weight={4}
          opacity={0.8}
          dashArray="10, 10"
        />
      )}
    </MapContainer>
  );
}

// 動的インポートでSSRを無効化
const Map = dynamic(() => Promise.resolve(MapComponent), {
  ssr: false,
  loading: () => (
    <div className="bg-gray-200 rounded-lg flex items-center justify-center" style={{ height: '300px' }}>
      <div className="text-gray-500">地図を読み込み中...</div>
    </div>
  ),
});

export default Map;

