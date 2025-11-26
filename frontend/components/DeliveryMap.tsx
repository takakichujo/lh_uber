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

interface DeliveryMapProps {
  orders: Array<{
    id: number;
    restaurant_name?: string;
    restaurant_address?: string;
    delivery_address: string;
    status: string;
  }>;
  height?: string;
}

// 東京のデフォルト座標
const TOKYO_CENTER = { lat: 35.6762, lng: 139.6503 };

function getRandomTokyoLocation(index: number) {
  const baseOffset = 0.015;
  const angle = (index * 137.5 * Math.PI) / 180; // 黄金角でスパイラル配置
  const radius = baseOffset * Math.sqrt(index + 1);
  return {
    lat: TOKYO_CENTER.lat + radius * Math.cos(angle),
    lng: TOKYO_CENTER.lng + radius * Math.sin(angle),
  };
}

function DeliveryMapComponent({ orders, height = '400px' }: DeliveryMapProps) {
  const [isClient, setIsClient] = useState(false);
  const [MapContainer, setMapContainer] = useState<any>(null);
  const [TileLayer, setTileLayer] = useState<any>(null);
  const [Marker, setMarker] = useState<any>(null);
  const [Popup, setPopup] = useState<any>(null);
  const [L, setL] = useState<any>(null);

  useEffect(() => {
    setIsClient(true);
    
    import('react-leaflet').then((mod) => {
      setMapContainer(() => mod.MapContainer);
      setTileLayer(() => mod.TileLayer);
      setMarker(() => mod.Marker);
      setPopup(() => mod.Popup);
    });

    import('leaflet').then((leaflet) => {
      setL(leaflet.default);
    });
  }, []);

  if (!isClient || !MapContainer || !TileLayer || !Marker || !Popup || !L) {
    return (
      <div style={{ height }} className="bg-gray-200 rounded-lg flex items-center justify-center">
        <div className="text-gray-500">地図を読み込み中...</div>
      </div>
    );
  }

  const orderIcon = L.divIcon({
    html: '<div style="font-size: 20px; background: #06c167; color: white; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">📦</div>',
    className: 'custom-marker',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });

  return (
    <MapContainer
      center={[TOKYO_CENTER.lat, TOKYO_CENTER.lng]}
      zoom={13}
      style={{ height, width: '100%', borderRadius: '0.5rem' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {orders.map((order, index) => {
        const coords = getRandomTokyoLocation(index);
        return (
          <Marker key={order.id} position={[coords.lat, coords.lng]} icon={orderIcon}>
            <Popup>
              <div className="min-w-[200px]">
                <div className="font-bold text-lg mb-2">注文 #{order.id}</div>
                <div className="space-y-1 text-sm">
                  <div>
                    <span className="font-semibold">🏪 レストラン:</span>
                    <div className="text-gray-600">{order.restaurant_name}</div>
                  </div>
                  <div>
                    <span className="font-semibold">📍 配達先:</span>
                    <div className="text-gray-600">{order.delivery_address}</div>
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

const DeliveryMap = dynamic(() => Promise.resolve(DeliveryMapComponent), {
  ssr: false,
  loading: () => (
    <div className="bg-gray-200 rounded-lg flex items-center justify-center" style={{ height: '400px' }}>
      <div className="text-gray-500">地図を読み込み中...</div>
    </div>
  ),
});

export default DeliveryMap;

