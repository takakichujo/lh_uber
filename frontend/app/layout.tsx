import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/Header';
import StoreInitializer from '@/components/StoreInitializer';

export const metadata: Metadata = {
  title: 'UberEats Clone - フードデリバリー',
  description: 'お気に入りのレストランから料理を注文',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <StoreInitializer>
          <Header />
          <main className="min-h-screen bg-gray-50">{children}</main>
        </StoreInitializer>
      </body>
    </html>
  );
}
