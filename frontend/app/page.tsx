"use client";

import { useState, useEffect } from "react";
import { restaurantAPI } from "@/lib/api";
import { Restaurant } from "@/lib/types";
import RestaurantCard from "@/components/RestaurantCard";
import RestaurantMap from "@/components/RestaurantMap";
import Loading from "@/components/Loading";
import { FiSearch, FiMap, FiGrid } from "react-icons/fi";

export default function Home() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");

  useEffect(() => {
    fetchRestaurants();
    fetchCategories();
  }, [selectedCategory, search]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (selectedCategory) params.category = selectedCategory;
      if (search) params.search = search;

      const response = await restaurantAPI.getAll(params);
      setRestaurants(response.data);
    } catch (error) {
      console.error("Error fetching restaurants:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await restaurantAPI.getCategories();
      setCategories(response.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary to-primary-dark text-white rounded-2xl p-8 mb-8">
        <h1 className="text-4xl font-bold mb-4">
          お気に入りのレストランから
          <br />
          料理を注文しよう
        </h1>
        <p className="text-lg opacity-90">
          地元の人気レストランから、あなたの好きな料理をお届けします
        </p>
      </div>

      {/* Search Bar & View Toggle */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
          <input
            type="text"
            placeholder="レストランや料理を検索..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
        <div className="flex bg-white rounded-full border border-gray-300 p-1">
          <button
            onClick={() => setViewMode("list")}
            className={`flex items-center space-x-2 px-4 py-2 rounded-full transition ${
              viewMode === "list"
                ? "bg-primary text-white"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <FiGrid />
            <span>リスト</span>
          </button>
          <button
            onClick={() => setViewMode("map")}
            className={`flex items-center space-x-2 px-4 py-2 rounded-full transition ${
              viewMode === "map"
                ? "bg-primary text-white"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <FiMap />
            <span>地図</span>
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="mb-8 overflow-x-auto">
        <div className="flex space-x-3 pb-2">
          <button
            onClick={() => setSelectedCategory("")}
            className={`px-6 py-2 rounded-full whitespace-nowrap transition ${
              selectedCategory === ""
                ? "bg-primary text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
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
                  ? "bg-primary text-white"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <Loading />
      ) : restaurants.length > 0 ? (
        viewMode === "list" ? (
          /* List View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        ) : (
          /* Map View */
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold flex items-center">
                  <FiMap className="mr-2 text-primary" />
                  レストランマップ
                </h2>
                <span className="text-gray-600 text-sm">
                  {restaurants.length}件のレストラン
                </span>
              </div>
              <RestaurantMap restaurants={restaurants} height="500px" />
              <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
                <div className="flex items-center">
                  <span className="text-xl mr-1">🍔</span>
                  <span>ファストフード</span>
                </div>
                <div className="flex items-center">
                  <span className="text-xl mr-1">☕</span>
                  <span>カフェ</span>
                </div>
                <div className="flex items-center">
                  <span className="text-xl mr-1">🍣</span>
                  <span>和食</span>
                </div>
                <div className="flex items-center">
                  <span className="text-xl mr-1">🍕</span>
                  <span>イタリアン</span>
                </div>
                <div className="flex items-center">
                  <span className="text-xl mr-1">🍜</span>
                  <span>ラーメン</span>
                </div>
                <div className="flex items-center">
                  <span className="text-xl mr-1">🍛</span>
                  <span>カレー</span>
                </div>
              </div>
            </div>

            {/* Restaurant Cards below map */}
            <div>
              <h3 className="text-lg font-bold mb-4">レストラン一覧</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {restaurants.map((restaurant) => (
                  <RestaurantCard key={restaurant.id} restaurant={restaurant} />
                ))}
              </div>
            </div>
          </div>
        )
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            レストランが見つかりませんでした
          </p>
        </div>
      )}
    </div>
  );
}
