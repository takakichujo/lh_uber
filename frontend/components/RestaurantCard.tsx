'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Restaurant } from '@/lib/types';
import { FiStar, FiClock, FiDollarSign } from 'react-icons/fi';

interface Props {
  restaurant: Restaurant;
}

export default function RestaurantCard({ restaurant }: Props) {
  return (
    <Link href={`/restaurant/${restaurant.id}`}>
      <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden cursor-pointer group">
        <div className="relative h-48 w-full">
          <Image
            src={restaurant.image}
            alt={restaurant.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {!restaurant.is_open && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <span className="text-white text-lg font-bold">閉店中</span>
            </div>
          )}
        </div>
        <div className="p-4">
          <h3 className="text-lg font-bold text-gray-900 mb-1 truncate">
            {restaurant.name}
          </h3>
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {restaurant.description}
          </p>
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <FiStar className="text-yellow-500" />
              <span>{restaurant.rating.toFixed(1)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <FiClock />
              <span>{restaurant.delivery_time}分</span>
            </div>
            <div className="flex items-center space-x-1">
              <FiDollarSign />
              <span>¥{restaurant.delivery_fee}</span>
            </div>
          </div>
          <div className="mt-2">
            <span className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
              {restaurant.category}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

