"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Restaurant } from "@/lib/types";

// Leaflet CSSをhead要素に追加
if (typeof window !== "undefined") {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
  link.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
  link.crossOrigin = "";
  if (!document.querySelector('link[href*="leaflet.css"]')) {
    document.head.appendChild(link);
  }

  const style = document.createElement("style");
  style.textContent =
    ".custom-marker { background: transparent; border: none; }";
  if (!document.querySelector("style[data-leaflet-custom]")) {
    style.setAttribute("data-leaflet-custom", "true");
    document.head.appendChild(style);
  }
}

interface RestaurantMapProps {
  restaurants: Restaurant[];
  height?: string;
  onSelectRestaurant?: (restaurant: Restaurant) => void;
}

// 東京のデフォルト座標
const TOKYO_CENTER = { lat: 35.6762, lng: 139.6503 };

// レストランごとにユニークな座標を生成
function getRestaurantLocation(index: number, total: number) {
  const baseOffset = 0.02;
  const angle = (index * 137.5 * Math.PI) / 180;
  const radius = baseOffset * Math.sqrt(index + 1) * 0.8;
  return {
    lat: TOKYO_CENTER.lat + radius * Math.cos(angle),
    lng: TOKYO_CENTER.lng + radius * Math.sin(angle),
  };
}

function RestaurantMapComponent({
  restaurants,
  height = "400px",
  onSelectRestaurant,
}: RestaurantMapProps) {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [MapContainer, setMapContainer] = useState<any>(null);
  const [TileLayer, setTileLayer] = useState<any>(null);
  const [Marker, setMarker] = useState<any>(null);
  const [Popup, setPopup] = useState<any>(null);
  const [L, setL] = useState<any>(null);

  useEffect(() => {
    setIsClient(true);

    import("react-leaflet").then((mod) => {
      setMapContainer(() => mod.MapContainer);
      setTileLayer(() => mod.TileLayer);
      setMarker(() => mod.Marker);
      setPopup(() => mod.Popup);
    });

    import("leaflet").then((leaflet) => {
      setL(leaflet.default);
    });
  }, []);

  const handleRestaurantClick = (restaurant: Restaurant) => {
    if (onSelectRestaurant) {
      onSelectRestaurant(restaurant);
    } else {
      router.push(`/restaurant/${restaurant.id}`);
    }
  };

  if (!isClient || !MapContainer || !TileLayer || !Marker || !Popup || !L) {
    return (
      <div
        style={{ height }}
        className="bg-gray-200 rounded-lg flex items-center justify-center"
      >
        <div className="text-gray-500">地図を読み込み中...</div>
      </div>
    );
  }

  return (
    <MapContainer
      center={[TOKYO_CENTER.lat, TOKYO_CENTER.lng]}
      zoom={13}
      style={{ height, width: "100%", borderRadius: "0.5rem" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {restaurants.map((restaurant, index) => {
        const coords = getRestaurantLocation(index, restaurants.length);

        // カテゴリーに応じたアイコン
        const getIcon = () => {
          let emoji = "🍽️";
          if (restaurant.category.includes("ファストフード")) emoji = "🍔";
          else if (restaurant.category.includes("カフェ")) emoji = "☕";
          else if (
            restaurant.category.includes("和食") ||
            restaurant.category.includes("寿司")
          )
            emoji = "🍣";
          else if (
            restaurant.category.includes("イタリアン") ||
            restaurant.category.includes("ピザ")
          )
            emoji = "🍕";
          else if (restaurant.category.includes("ラーメン")) emoji = "🍜";
          else if (restaurant.category.includes("カレー")) emoji = "🍛";

          return L.divIcon({
            html: `<div style="font-size: 24px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));">${emoji}</div>`,
            className: "custom-marker",
            iconSize: [30, 30],
            iconAnchor: [15, 15],
          });
        };

        return (
          <Marker
            key={restaurant.id}
            position={[coords.lat, coords.lng]}
            icon={getIcon()}
            eventHandlers={{
              click: () => handleRestaurantClick(restaurant),
            }}
          >
            <Popup>
              <div className="min-w-[200px]">
                <div className="font-bold text-lg mb-1">{restaurant.name}</div>
                <div className="text-sm text-gray-600 mb-2">
                  {restaurant.category}
                </div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span>⭐ {restaurant.rating.toFixed(1)}</span>
                  <span>🚚 {restaurant.delivery_time}分</span>
                  <span>💰 ¥{restaurant.delivery_fee}</span>
                </div>
                <button
                  onClick={() => handleRestaurantClick(restaurant)}
                  className="w-full bg-green-500 text-white py-2 rounded text-sm font-semibold hover:bg-green-600 transition"
                >
                  メニューを見る
                </button>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

const RestaurantMap = dynamic(() => Promise.resolve(RestaurantMapComponent), {
  ssr: false,
  loading: () => (
    <div
      className="bg-gray-200 rounded-lg flex items-center justify-center"
      style={{ height: "400px" }}
    >
      <div className="text-gray-500">地図を読み込み中...</div>
    </div>
  ),
});

export default RestaurantMap;
