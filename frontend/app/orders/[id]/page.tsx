'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuthStore } from '@/lib/store';
import { orderAPI } from '@/lib/api';
import { Order } from '@/lib/types';
import Loading from '@/components/Loading';
import Map from '@/components/Map';
import { FiMapPin, FiClock, FiPackage, FiNavigation } from 'react-icons/fi';

const statusSteps = [
  { key: 'pending', label: '注文受付中' },
  { key: 'confirmed', label: '注文確定' },
  { key: 'preparing', label: '調理中' },
  { key: 'ready', label: '配達準備完了' },
  { key: 'picked_up', label: '配達中' },
  { key: 'delivered', label: '配達完了' },
];

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    } else if (params.id) {
      fetchOrder();
      // Poll for updates every 10 seconds
      const interval = setInterval(fetchOrder, 10000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, params.id, router]);

  const fetchOrder = async () => {
    try {
      const response = await orderAPI.getById(Number(params.id));
      setOrder(response.data);
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !order) {
    return <Loading />;
  }

  const currentStepIndex = statusSteps.findIndex((step) => step.key === order.status);
  const isCancelled = order.status === 'cancelled';
  const showMap = !isCancelled && order.status !== 'delivered';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">注文詳細</h1>

      {/* Order Status */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold mb-6">配達状況</h2>
        
        {isCancelled ? (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg text-center font-semibold">
            この注文はキャンセルされました
          </div>
        ) : (
          <div className="relative">
            <div className="flex justify-between">
              {statusSteps.map((step, index) => (
                <div key={step.key} className="flex flex-col items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                      index <= currentStepIndex
                        ? 'bg-primary text-white'
                        : 'bg-gray-200 text-gray-400'
                    }`}
                  >
                    {index < currentStepIndex ? '✓' : index + 1}
                  </div>
                  <span
                    className={`text-xs text-center ${
                      index <= currentStepIndex ? 'text-gray-900 font-semibold' : 'text-gray-400'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 -z-10">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Delivery Map */}
      {showMap && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <FiNavigation className="mr-2 text-primary" />
            配達マップ
          </h2>
          <Map
            restaurantAddress={order.restaurant_address}
            deliveryAddress={order.delivery_address}
            restaurantName={order.restaurant_name}
            showRoute={true}
            height="350px"
          />
          <div className="mt-4 flex items-center justify-center space-x-6 text-sm">
            <div className="flex items-center">
              <span className="text-xl mr-2">🏪</span>
              <span>レストラン</span>
            </div>
            <div className="flex items-center">
              <span className="text-xl mr-2">📍</span>
              <span>配達先</span>
            </div>
            <div className="flex items-center">
              <div className="w-6 h-0.5 bg-primary mr-2" style={{ borderStyle: 'dashed' }}></div>
              <span>配達ルート</span>
            </div>
          </div>
        </div>
      )}

      {/* Restaurant Info */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center space-x-4 mb-4">
          {order.restaurant_image && (
            <div className="relative w-20 h-20 rounded-lg overflow-hidden">
              <Image
                src={order.restaurant_image}
                alt={order.restaurant_name || 'Restaurant'}
                fill
                className="object-cover"
              />
            </div>
          )}
          <div>
            <h2 className="text-xl font-bold">{order.restaurant_name}</h2>
            {order.restaurant_address && (
              <p className="text-gray-600 text-sm">{order.restaurant_address}</p>
            )}
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">注文内容</h2>
        <div className="space-y-3 mb-4">
          {order.items?.map((item, index) => (
            <div key={index} className="flex justify-between">
              <span className="text-gray-700">
                {item.name} × {item.quantity}
              </span>
              <span className="font-semibold">¥{item.price * item.quantity}</span>
            </div>
          ))}
        </div>

        <div className="border-t pt-3 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">小計</span>
            <span>¥{order.subtotal}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">配達料</span>
            <span>¥{order.delivery_fee}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">消費税</span>
            <span>¥{order.tax}</span>
          </div>
          <div className="border-t pt-2 flex justify-between text-lg font-bold">
            <span>合計</span>
            <span className="text-primary">¥{order.total}</span>
          </div>
        </div>
      </div>

      {/* Delivery Info */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">配達情報</h2>
        <div className="space-y-3">
          <div className="flex items-start space-x-3">
            <FiMapPin className="text-primary text-xl mt-1" />
            <div>
              <p className="font-semibold">配達先</p>
              <p className="text-gray-600">{order.delivery_address}</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <FiClock className="text-primary text-xl mt-1" />
            <div>
              <p className="font-semibold">注文日時</p>
              <p className="text-gray-600">
                {new Date(order.created_at).toLocaleString('ja-JP')}
              </p>
            </div>
          </div>
          {order.notes && (
            <div className="flex items-start space-x-3">
              <FiPackage className="text-primary text-xl mt-1" />
              <div>
                <p className="font-semibold">備考</p>
                <p className="text-gray-600">{order.notes}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
