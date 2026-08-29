import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { ProgressProvider } from '../store/progress-context';
import { LocaleProvider } from '../store/locale-context';
import { LayoutPreferencesProvider } from '../store/layout-preferences-context';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });
const deploymentBasePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/$/, '') ?? '';
const deploymentUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
const socialImage = `${deploymentBasePath}/og.png`;

export const metadata: Metadata = {
  metadataBase: new URL(deploymentUrl),
  title: 'Cloud Native Mental Model Lab',
  description: 'See, predict, and understand how Kubernetes systems actually work.',
  openGraph: {
    title: 'Cloud Native Mental Model Lab',
    description: 'See. Predict. Understand.',
    images: [{ url: socialImage, width: 1200, height: 630, alt: 'Cloud Native Mental Model Lab architecture preview' }],
  },
  twitter: { card: 'summary_large_image', title: 'Cloud Native Mental Model Lab', description: 'See. Predict. Understand.', images: [socialImage] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable}`}><LocaleProvider><ProgressProvider><LayoutPreferencesProvider>{children}</LayoutPreferencesProvider></ProgressProvider></LocaleProvider></body>
    </html>
  );
}
