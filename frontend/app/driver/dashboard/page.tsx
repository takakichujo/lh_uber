'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { orderAPI } from '@/lib/api';
import { Order } from '@/lib/types';
import Loading from '@/components/Loading';
import DeliveryMap from '@/components/DeliveryMap';
import Map from '@/components/Map';
import { FiMapPin, FiPhone, FiMap } from 'react-icons/fi';

export default function DriverDashboard() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [myDeliveries, setMyDeliveries] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'available' | 'my-deliveries'>('available');
  const [showMap, setShowMap] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    } else if (user?.role !== 'driver') {
      alert('配達員アカウントでのみアクセスできます');
      router.push('/');
    } else {
      fetchOrders();
      const interval = setInterval(fetchOrders, 10000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, user, router]);

  const fetchOrders = async () => {
    try {
      const [available, myDelivs] = await Promise.all([
        orderAPI.getAvailableOrders(),
        orderAPI.getMyDeliveries(),
      ]);
      setAvailableOrders(available.data);
      setMyDeliveries(myDelivs.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptOrder = async (orderId: number) => {
    try {
      await orderAPI.assignDriver(orderId);
      fetchOrders();
      setActiveTab('my-deliveries');
      setSelectedOrder(null);
    } catch (error: any) {
      alert(error.response?.data?.error || '注文の受け取りに失敗しました');
    }
  };

  const handleCompleteDelivery = async (orderId: number) => {
    try {
      await orderAPI.updateStatus(orderId, 'delivered');
      fetchOrders();
      setSelectedOrder(null);
    } catch (error: any) {
      alert(error.response?.data?.error || '配達完了の処理に失敗しました');
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">配達管理画面</h1>
        <button
          onClick={() => setShowMap(!showMap)}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition ${
            showMap ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700'
          }`}
        >
          <FiMap />
          <span>{showMap ? '地図を隠す' : '地図を表示'}</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-green-50 rounded-lg shadow-md p-6">
          <p className="text-gray-600 text-sm mb-1">利用可能な配達</p>
          <p className="text-3xl font-bold text-green-600">{availableOrders.length}</p>
        </div>
        <div className="bg-blue-50 rounded-lg shadow-md p-6">
          <p className="text-gray-600 text-sm mb-1">配達中</p>
          <p className="text-3xl font-bold text-blue-600">{myDeliveries.length}</p>
        </div>
      </div>

      {/* Map */}
      {showMap && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <FiMap className="mr-2 text-primary" />
            {activeTab === 'available' ? '利用可能な配達マップ' : '配達中のルート'}
          </h2>
          {activeTab === 'available' ? (
            availableOrders.length > 0 ? (
              <DeliveryMap orders={availableOrders} height="400px" />
            ) : (
              <div className="h-[400px] bg-gray-100 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">利用可能な配達はありません</p>
              </div>
            )
          ) : selectedOrder ? (
            <Map
              restaurantAddress={selectedOrder.restaurant_address}
              deliveryAddress={selectedOrder.delivery_address}
              restaurantName={selectedOrder.restaurant_name}
              showRoute={true}
              height="400px"
            />
          ) : myDeliveries.length > 0 ? (
            <DeliveryMap orders={myDeliveries} height="400px" />
          ) : (
            <div className="h-[400px] bg-gray-100 rounded-lg flex items-center justify-center">
              <p className="text-gray-500">配達中の注文はありません</p>
            </div>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="flex space-x-2 mb-6">
        <button
          onClick={() => { setActiveTab('available'); setSelectedOrder(null); }}
          className={`flex-1 py-3 rounded-lg font-semibold transition ${
            activeTab === 'available'
              ? 'bg-primary text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          利用可能な配達 ({availableOrders.length})
        </button>
        <button
          onClick={() => { setActiveTab('my-deliveries'); setSelectedOrder(null); }}
          className={`flex-1 py-3 rounded-lg font-semibold transition ${
            activeTab === 'my-deliveries'
              ? 'bg-primary text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          配達中 ({myDeliveries.length})
        </button>
      </div>

      {/* Available Orders */}
      {activeTab === 'available' && (
        <div className="space-y-4">
          {availableOrders.length > 0 ? (
            availableOrders.map((order) => (
              <div 
                key={order.id} 
                className={`bg-white rounded-lg shadow-md p-6 cursor-pointer transition ${
                  selectedOrder?.id === order.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setSelectedOrder(order)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold mb-1">注文 #{order.id}</h3>
                    <p className="text-gray-600 text-sm">
                      {new Date(order.created_at).toLocaleString('ja-JP')}
                    </p>
                  </div>
                  <span className="text-xl font-bold text-primary">¥{order.total}</span>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-start space-x-2">
                    <FiMapPin className="text-red-500 text-xl mt-1" />
                    <div>
                      <p className="font-semibold text-sm">レストラン</p>
                      <p className="text-sm text-gray-600">{order.restaurant_name}</p>
                      <p className="text-sm text-gray-600">{order.restaurant_address}</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <FiMapPin className="text-green-500 text-xl mt-1" />
                    <div>
                      <p className="font-semibold text-sm">配達先</p>
                      <p className="text-sm text-gray-600">{order.delivery_address}</p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); handleAcceptOrder(order.id); }}
                  className="w-full bg-primary text-white py-3 rounded-lg hover:bg-primary-dark transition font-semibold"
                >
                  配達を受け取る
                </button>
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-white rounded-lg shadow-md">
              <p className="text-gray-500 text-lg">利用可能な配達はありません</p>
            </div>
          )}
        </div>
      )}

      {/* My Deliveries */}
      {activeTab === 'my-deliveries' && (
        <div className="space-y-4">
          {myDeliveries.length > 0 ? (
            myDeliveries.map((order) => (
              <div 
                key={order.id} 
                className={`bg-white rounded-lg shadow-md p-6 cursor-pointer transition ${
                  selectedOrder?.id === order.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setSelectedOrder(order)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold mb-1">注文 #{order.id}</h3>
                    <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                      配達中
                    </span>
                  </div>
                  <span className="text-xl font-bold text-primary">¥{order.total}</span>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-start space-x-2">
                    <FiMapPin className="text-red-500 text-xl mt-1" />
                    <div className="flex-1">
                      <p className="font-semibold text-sm">レストラン</p>
                      <p className="text-sm text-gray-600">{order.restaurant_name}</p>
                      <p className="text-sm text-gray-600">{order.restaurant_address}</p>
                    </div>
                    {order.restaurant_phone && (
                      <a
                        href={`tel:${order.restaurant_phone}`}
                        className="text-primary hover:text-primary-dark"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <FiPhone className="text-xl" />
                      </a>
                    )}
                  </div>
                  <div className="flex items-start space-x-2">
                    <FiMapPin className="text-green-500 text-xl mt-1" />
                    <div className="flex-1">
                      <p className="font-semibold text-sm">配達先</p>
                      <p className="text-sm text-gray-600">{order.customer_name}</p>
                      <p className="text-sm text-gray-600">{order.delivery_address}</p>
                    </div>
                    {order.customer_phone && (
                      <a
                        href={`tel:${order.customer_phone}`}
                        className="text-primary hover:text-primary-dark"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <FiPhone className="text-xl" />
                      </a>
                    )}
                  </div>
                </div>

                {order.notes && (
                  <div className="bg-yellow-50 p-3 rounded-lg mb-4">
                    <p className="text-sm font-semibold text-gray-700">備考:</p>
                    <p className="text-sm text-gray-600">{order.notes}</p>
                  </div>
                )}

                <button
                  onClick={(e) => { e.stopPropagation(); handleCompleteDelivery(order.id); }}
                  className="w-full bg-green-500 text-white py-3 rounded-lg hover:bg-green-600 transition font-semibold"
                >
                  配達完了
                </button>
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-white rounded-lg shadow-md">
              <p className="text-gray-500 text-lg">配達中の注文はありません</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
