'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { restaurantAPI } from '@/lib/api';
import { useAuthStore, useCartStore } from '@/lib/store';
import { Restaurant, MenuItem } from '@/lib/types';
import MenuItemCard from '@/components/MenuItemCard';
import Loading from '@/components/Loading';
import { FiStar, FiClock, FiDollarSign, FiMapPin, FiPhone } from 'react-icons/fi';

export default function RestaurantPage() {
  const params = useParams();
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { addItem } = useCartStore();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    if (params.id) {
      fetchRestaurant();
      fetchMenu();
    }
  }, [params.id]);

  const fetchRestaurant = async () => {
    try {
      const response = await restaurantAPI.getById(Number(params.id));
      setRestaurant(response.data);
    } catch (error) {
      console.error('Error fetching restaurant:', error);
    }
  };

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const response = await restaurantAPI.getMenu(Number(params.id));
      setMenuItems(response.data);
    } catch (error) {
      console.error('Error fetching menu:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (item: MenuItem) => {
    if (!isAuthenticated()) {
      alert('カートに追加するにはログインしてください');
      router.push('/login');
      return;
    }

    if (user?.role !== 'customer') {
      alert('お客様のアカウントでのみ注文できます');
      return;
    }

    if (restaurant) {
      addItem(item, restaurant);
    }
  };

  const categories = Array.from(new Set(menuItems.map((item) => item.category)));
  const filteredItems = selectedCategory
    ? menuItems.filter((item) => item.category === selectedCategory)
    : menuItems;

  if (loading || !restaurant) {
    return <Loading />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Restaurant Header */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
        <div className="relative h-64 w-full">
          <Image
            src={restaurant.image}
            alt={restaurant.name}
            fill
            className="object-cover"
          />
        </div>
        <div className="p-6">
          <h1 className="text-3xl font-bold mb-2">{restaurant.name}</h1>
          <p className="text-gray-600 mb-4">{restaurant.description}</p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="flex items-center space-x-2">
              <FiStar className="text-yellow-500 text-xl" />
              <span className="font-semibold">{restaurant.rating.toFixed(1)}</span>
            </div>
            <div className="flex items-center space-x-2">
              <FiClock className="text-gray-500 text-xl" />
              <span>{restaurant.delivery_time}分</span>
            </div>
            <div className="flex items-center space-x-2">
              <FiDollarSign className="text-gray-500 text-xl" />
              <span>配達料: ¥{restaurant.delivery_fee}</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-gray-500">最低注文:</span>
              <span>¥{restaurant.min_order}</span>
            </div>
          </div>

          <div className="border-t pt-4 space-y-2">
            <div className="flex items-center space-x-2 text-gray-600">
              <FiMapPin />
              <span>{restaurant.address}</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <FiPhone />
              <span>{restaurant.phone}</span>
            </div>
          </div>

          {!restaurant.is_open && (
            <div className="mt-4 bg-red-50 text-red-600 p-3 rounded-lg text-center font-semibold">
              現在閉店中です
            </div>
          )}
        </div>
      </div>

      {/* Category Filter */}
      {categories.length > 1 && (
        <div className="mb-6 overflow-x-auto">
          <div className="flex space-x-3 pb-2">
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-6 py-2 rounded-full whitespace-nowrap transition ${
                selectedCategory === ''
                  ? 'bg-primary text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              すべて
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-2 rounded-full whitespace-nowrap transition ${
                  selectedCategory === category
                    ? 'bg-primary text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Menu Items */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold mb-4">メニュー</h2>
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                onAdd={handleAddToCart}
              />
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">
            このカテゴリーにはメニューがありません
          </p>
        )}
      </div>
    </div>
  );
}

