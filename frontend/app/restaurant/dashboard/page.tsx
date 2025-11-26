'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { orderAPI } from '@/lib/api';
import { Order } from '@/lib/types';
import Loading from '@/components/Loading';

const statusOptions = [
  { value: 'pending', label: '注文受付中' },
  { value: 'confirmed', label: '注文確定' },
  { value: 'preparing', label: '調理中' },
  { value: 'ready', label: '配達準備完了' },
  { value: 'cancelled', label: 'キャンセル' },
];

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-purple-100 text-purple-800',
  ready: 'bg-green-100 text-green-800',
  picked_up: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function RestaurantDashboard() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    } else if (user?.role !== 'restaurant') {
      alert('レストランアカウントでのみアクセスできます');
      router.push('/');
    } else {
      fetchOrders();
      const interval = setInterval(fetchOrders, 10000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, user, router]);

  const fetchOrders = async () => {
    try {
      const response = await orderAPI.getRestaurantOrders();
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    try {
      await orderAPI.updateStatus(orderId, newStatus);
      fetchOrders();
    } catch (error: any) {
      alert(error.response?.data?.error || 'ステータスの更新に失敗しました');
    }
  };

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(order => order.status === filter);

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">レストラン管理画面</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-gray-600 text-sm mb-1">全注文</p>
          <p className="text-3xl font-bold">{orders.length}</p>
        </div>
        <div className="bg-yellow-50 rounded-lg shadow-md p-6">
          <p className="text-gray-600 text-sm mb-1">新規注文</p>
          <p className="text-3xl font-bold text-yellow-600">
            {orders.filter(o => o.status === 'pending').length}
          </p>
        </div>
        <div className="bg-purple-50 rounded-lg shadow-md p-6">
          <p className="text-gray-600 text-sm mb-1">調理中</p>
          <p className="text-3xl font-bold text-purple-600">
            {orders.filter(o => o.status === 'preparing').length}
          </p>
        </div>
        <div className="bg-green-50 rounded-lg shadow-md p-6">
          <p className="text-gray-600 text-sm mb-1">配達準備完了</p>
          <p className="text-3xl font-bold text-green-600">
            {orders.filter(o => o.status === 'ready').length}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="mb-6 overflow-x-auto">
        <div className="flex space-x-3 pb-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-6 py-2 rounded-full whitespace-nowrap transition ${
              filter === 'all'
                ? 'bg-primary text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            すべて ({orders.length})
          </button>
          {statusOptions.map((status) => (
            <button
              key={status.value}
              onClick={() => setFilter(status.value)}
              className={`px-6 py-2 rounded-full whitespace-nowrap transition ${
                filter === status.value
                  ? 'bg-primary text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {status.label} ({orders.filter(o => o.status === status.value).length})
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length > 0 ? (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div key={order.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold mb-1">注文 #{order.id}</h3>
                  <p className="text-gray-600 text-sm">
                    {order.customer_name} - {order.customer_phone}
                  </p>
                  <p className="text-gray-600 text-sm">
                    {new Date(order.created_at).toLocaleString('ja-JP')}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    statusColors[order.status]
                  }`}
                >
                  {statusOptions.find(s => s.value === order.status)?.label}
                </span>
              </div>

              {/* Order Items */}
              <div className="border-t border-b py-3 mb-4">
                {order.items?.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm mb-1">
                    <span>{item.name} × {item.quantity}</span>
                    <span>¥{item.price * item.quantity}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold mt-2 pt-2 border-t">
                  <span>合計</span>
                  <span className="text-primary">¥{order.total}</span>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="mb-4">
                <p className="text-sm font-semibold text-gray-700">配達先:</p>
                <p className="text-sm text-gray-600">{order.delivery_address}</p>
                {order.notes && (
                  <>
                    <p className="text-sm font-semibold text-gray-700 mt-2">備考:</p>
                    <p className="text-sm text-gray-600">{order.notes}</p>
                  </>
                )}
              </div>

              {/* Status Update */}
              {order.status !== 'delivered' && order.status !== 'cancelled' && (
                <div className="flex space-x-2">
                  {order.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleStatusChange(order.id, 'confirmed')}
                        className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition font-semibold"
                      >
                        注文を確定
                      </button>
                      <button
                        onClick={() => handleStatusChange(order.id, 'cancelled')}
                        className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition font-semibold"
                      >
                        キャンセル
                      </button>
                    </>
                  )}
                  {order.status === 'confirmed' && (
                    <button
                      onClick={() => handleStatusChange(order.id, 'preparing')}
                      className="flex-1 bg-purple-500 text-white py-2 rounded-lg hover:bg-purple-600 transition font-semibold"
                    >
                      調理を開始
                    </button>
                  )}
                  {order.status === 'preparing' && (
                    <button
                      onClick={() => handleStatusChange(order.id, 'ready')}
                      className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition font-semibold"
                    >
                      配達準備完了
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <p className="text-gray-500 text-lg">注文がありません</p>
        </div>
      )}
    </div>
  );
}

