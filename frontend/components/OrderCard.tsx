'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Order } from '@/lib/types';

interface Props {
  order: Order;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-purple-100 text-purple-800',
  ready: 'bg-green-100 text-green-800',
  picked_up: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800',
};

const statusText: Record<string, string> = {
  pending: '注文受付中',
  confirmed: '注文確定',
  preparing: '調理中',
  ready: '配達準備完了',
  picked_up: '配達中',
  delivered: '配達完了',
  cancelled: 'キャンセル',
};

export default function OrderCard({ order }: Props) {
  return (
    <Link href={`/orders/${order.id}`}>
      <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-4 cursor-pointer">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            {order.restaurant_image && (
              <div className="relative w-16 h-16 rounded-lg overflow-hidden">
                <Image
                  src={order.restaurant_image}
                  alt={order.restaurant_name || 'Restaurant'}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <div>
              <h3 className="font-bold text-lg">{order.restaurant_name}</h3>
              <p className="text-gray-600 text-sm">
                {new Date(order.created_at).toLocaleString('ja-JP')}
              </p>
            </div>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-sm font-semibold ${
              statusColors[order.status]
            }`}
          >
            {statusText[order.status]}
          </span>
        </div>

        <div className="border-t pt-3 mt-3">
          <div className="space-y-1 mb-2">
            {order.items?.slice(0, 3).map((item, index) => (
              <div key={index} className="flex justify-between text-sm">
                <span className="text-gray-700">
                  {item.name} × {item.quantity}
                </span>
                <span className="text-gray-900">¥{item.price * item.quantity}</span>
              </div>
            ))}
            {order.items && order.items.length > 3 && (
              <p className="text-sm text-gray-500">
                他 {order.items.length - 3} 品...
              </p>
            )}
          </div>

          <div className="border-t pt-2 mt-2">
            <div className="flex justify-between text-sm font-semibold">
              <span>合計金額</span>
              <span className="text-primary text-lg">¥{order.total}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

