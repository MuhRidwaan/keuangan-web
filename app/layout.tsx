import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { ToastProvider } from '@/components/providers/ToastProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Finance & Agenda Platform — Modern Keuangan & Jadwal',
  description: 'Kelola keuangan harian, budget bulanan, laporan analisis, agenda bersama, dan tabungan impian dengan mudah.',
  metadataBase: new URL('http://localhost:3000'),
  icons: {
    icon: '/finagenda-logo-simple.svg',
    apple: '/finagenda-logo-simple.svg',
  },
  openGraph: {
    title: 'FinAgenda Pro - Platform Keuangan & Agenda Modern',
    description: 'Kelola keuangan harian, budget bulanan, agenda bersama dengan mudah',
    type: 'website',
    images: [
      {
        url: '/finagenda-logo.svg',
        width: 512,
        height: 512,
        alt: 'FinAgenda Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FinAgenda Pro - Platform Keuangan & Agenda Modern',
    description: 'Kelola keuangan harian, budget bulanan, agenda bersama dengan mudah',
    images: ['/finagenda-logo.svg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="dark h-full">
      <body className={`${inter.className} min-h-full flex flex-col antialiased`}>
        <ThemeProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
