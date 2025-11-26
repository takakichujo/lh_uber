'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore, useCartStore } from '@/lib/store';
import { orderAPI } from '@/lib/api';

export default function CheckoutPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { items, restaurant, clearCart, getTotal } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    delivery_address: user?.address || '',
    notes: '',
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    } else if (items.length === 0) {
      router.push('/cart');
    }
  }, [isAuthenticated, items, router]);

  const subtotal = getTotal();
  const deliveryFee = restaurant?.delivery_fee || 0;
  const tax = Math.round(subtotal * 0.1);
  const total = subtotal + deliveryFee + tax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderData = {
        restaurant_id: restaurant?.id,
        items: items.map((item) => ({
          menu_item_id: item.id,
          quantity: item.quantity,
          price: item.price,
          name: item.name,
        })),
        delivery_address: formData.delivery_address,
        notes: formData.notes,
      };

      const response = await orderAPI.create(orderData);
      clearCart();
      router.push(`/orders/${response.data.id}`);
    } catch (error: any) {
      alert(error.response?.data?.error || '注文に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">注文内容の確認</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Delivery Address */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">配達先住所</h2>
          <textarea
            required
            value={formData.delivery_address}
            onChange={(e) =>
              setFormData({ ...formData, delivery_address: e.target.value })
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            rows={3}
            placeholder="配達先の住所を入力してください"
          />
        </div>

        {/* Notes */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">備考（任意）</h2>
          <textarea
            value={formData.notes}
            onChange={(e) =>
              setFormData({ ...formData, notes: e.target.value })
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            rows={3}
            placeholder="配達に関する特記事項など"
          />
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">注文概要</h2>
          
          <div className="space-y-2 mb-4">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-gray-700">
                  {item.name} × {item.quantity}
                </span>
                <span>¥{item.price * item.quantity}</span>
              </div>
            ))}
          </div>

          <div className="border-t pt-3 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">小計</span>
              <span>¥{subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">配達料</span>
              <span>¥{deliveryFee}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">消費税</span>
              <span>¥{tax}</span>
            </div>
            <div className="border-t pt-2 flex justify-between text-lg font-bold">
              <span>合計</span>
              <span className="text-primary">¥{total}</span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary text-white py-4 rounded-lg font-semibold text-lg hover:bg-primary-dark transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? '注文中...' : '注文を確定する'}
        </button>
      </form>
    </div>
  );
}

