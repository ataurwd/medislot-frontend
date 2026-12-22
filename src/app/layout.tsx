import { AppProviders } from '@/providers/AppProviders';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'MediSlot — Better Healthcare, Without the Wait',
  description:
    'Book doctor appointments by selecting available time slots and communicate securely with healthcare professionals.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-background text-navy antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
