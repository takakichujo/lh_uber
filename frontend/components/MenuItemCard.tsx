'use client';

import Image from 'next/image';
import { MenuItem } from '@/lib/types';
import { FiPlus } from 'react-icons/fi';

interface Props {
  item: MenuItem;
  onAdd: (item: MenuItem) => void;
}

export default function MenuItemCard({ item, onAdd }: Props) {
  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
      <div className="flex">
        <div className="flex-1 p-4">
          <h3 className="text-lg font-bold text-gray-900 mb-1">{item.name}</h3>
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {item.description}
          </p>
          <div className="flex items-center justify-between">
            <span className="text-xl font-bold text-primary">¥{item.price}</span>
            {item.is_available ? (
              <button
                onClick={() => onAdd(item)}
                className="bg-primary text-white p-2 rounded-full hover:bg-primary-dark transition flex items-center justify-center"
              >
                <FiPlus className="text-xl" />
              </button>
            ) : (
              <span className="text-red-500 text-sm font-semibold">品切れ</span>
            )}
          </div>
        </div>
        <div className="relative w-32 h-32">
          <Image
            src={item.image}
            alt={item.name}
            fill
            className="object-cover"
          />
        </div>
      </div>
    </div>
  );
}

