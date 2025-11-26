'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuthStore, useCartStore } from '@/lib/store';
import { FiPlus, FiMinus, FiTrash2 } from 'react-icons/fi';

export default function CartPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { items, restaurant, updateQuantity, removeItem, clearCart, getTotal } = useCartStore();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    } else if (user?.role !== 'customer') {
      alert('お客様のアカウントでのみ注文できます');
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  const subtotal = getTotal();
  const deliveryFee = restaurant?.delivery_fee || 0;
  const tax = Math.round(subtotal * 0.1);
  const total = subtotal + deliveryFee + tax;

  const handleCheckout = () => {
    if (items.length === 0) return;
    if (restaurant && subtotal < restaurant.min_order) {
      alert(`最低注文金額は¥${restaurant.min_order}です`);
      return;
    }
    router.push('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">カートが空です</h1>
          <p className="text-gray-600 mb-8">
            レストランから料理を選んでカートに追加しましょう
          </p>
          <button
            onClick={() => router.push('/')}
            className="bg-primary text-white px-8 py-3 rounded-full hover:bg-primary-dark transition font-semibold"
          >
            レストランを見る
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">カート</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {/* Restaurant Info */}
          {restaurant && (
            <div className="bg-white rounded-lg shadow-md p-4 mb-4">
              <div className="flex items-center space-x-4">
                <div className="relative w-16 h-16 rounded-lg overflow-hidden">
                  <Image
                    src={restaurant.image}
                    alt={restaurant.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <h2 className="font-bold text-lg">{restaurant.name}</h2>
                  <p className="text-sm text-gray-600">
                    配達時間: {restaurant.delivery_time}分
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Cart Items */}
          <div className="bg-white rounded-lg shadow-md divide-y">
            {items.map((item) => (
              <div key={item.id} className="p-4 flex items-center space-x-4">
                <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">{item.name}</h3>
                  <p className="text-primary font-bold">¥{item.price}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="bg-gray-100 p-2 rounded-full hover:bg-gray-200 transition"
                  >
                    <FiMinus />
                  </button>
                  <span className="font-semibold w-8 text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="bg-gray-100 p-2 rounded-full hover:bg-gray-200 transition"
                  >
                    <FiPlus />
                  </button>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-red-500 p-2 hover:bg-red-50 rounded-full transition"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={clearCart}
            className="text-red-500 hover:text-red-600 transition font-semibold"
          >
            カートをクリア
          </button>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-20">
            <h2 className="text-xl font-bold mb-4">注文概要</h2>
            
            <div className="space-y-3 mb-4">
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
              <div className="border-t pt-3 flex justify-between text-lg font-bold">
                <span>合計</span>
                <span className="text-primary">¥{total}</span>
              </div>
            </div>

            {restaurant && subtotal < restaurant.min_order && (
              <div className="bg-yellow-50 text-yellow-800 p-3 rounded-lg mb-4 text-sm">
                最低注文金額: ¥{restaurant.min_order}
                <br />
                あと¥{restaurant.min_order - subtotal}必要です
              </div>
            )}

            <button
              onClick={handleCheckout}
              disabled={restaurant ? subtotal < restaurant.min_order : false}
              className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-dark transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              注文に進む
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

