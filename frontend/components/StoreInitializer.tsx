'use client';

import { useEffect, useState } from 'react';
import { initializeAuth, initializeCart } from '@/lib/store';

export default function StoreInitializer({ children }: { children: React.ReactNode }) {
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    initializeAuth();
    initializeCart();
    setIsInitialized(true);
  }, []);

  // Show nothing until initialized to prevent hydration mismatch
  if (!isInitialized) {
    return <>{children}</>;
  }

  return <>{children}</>;
}

