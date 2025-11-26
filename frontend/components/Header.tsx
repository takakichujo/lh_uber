'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { useCartStore } from '@/lib/store';
import { FiShoppingCart, FiUser, FiLogOut, FiHome, FiPackage } from 'react-icons/fi';

export default function Header() {
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuthStore();
  const { getItemCount } = useCartStore();
  const itemCount = getItemCount();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-2">
            <div className="text-2xl font-bold text-primary">🍔 UberEats</div>
          </Link>

          <nav className="flex items-center space-x-6">
            {isAuthenticated() ? (
              <>
                <Link
                  href="/"
                  className="flex items-center space-x-1 text-gray-700 hover:text-primary transition"
                >
                  <FiHome />
                  <span>ホーム</span>
                </Link>

                <Link
                  href="/orders"
                  className="flex items-center space-x-1 text-gray-700 hover:text-primary transition"
                >
                  <FiPackage />
                  <span>注文履歴</span>
                </Link>

                {user?.role === 'restaurant' && (
                  <Link
                    href="/restaurant/dashboard"
                    className="text-gray-700 hover:text-primary transition"
                  >
                    レストラン管理
                  </Link>
                )}

                {user?.role === 'driver' && (
                  <Link
                    href="/driver/dashboard"
                    className="text-gray-700 hover:text-primary transition"
                  >
                    配達管理
                  </Link>
                )}

                {user?.role === 'customer' && (
                  <Link
                    href="/cart"
                    className="flex items-center space-x-1 text-gray-700 hover:text-primary transition relative"
                  >
                    <FiShoppingCart className="text-xl" />
                    {itemCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {itemCount}
                      </span>
                    )}
                  </Link>
                )}

                <div className="flex items-center space-x-3">
                  <span className="text-gray-700 flex items-center space-x-1">
                    <FiUser />
                    <span>{user?.name}</span>
                  </span>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 text-gray-700 hover:text-red-500 transition"
                  >
                    <FiLogOut />
                    <span>ログアウト</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-gray-700 hover:text-primary transition"
                >
                  ログイン
                </Link>
                <Link
                  href="/register"
                  className="bg-primary text-white px-4 py-2 rounded-full hover:bg-primary-dark transition"
                >
                  新規登録
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}

