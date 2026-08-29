import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { ProgressProvider } from '../store/progress-context';
import { LocaleProvider } from '../store/locale-context';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://cloud-native-mental-model-lab.drose01rrr.chatgpt.site'),
  title: 'Cloud Native Mental Model Lab',
  description: 'See, predict, and understand how Kubernetes systems actually work.',
  openGraph: {
    title: 'Cloud Native Mental Model Lab',
    description: 'See. Predict. Understand.',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Cloud Native Mental Model Lab architecture preview' }],
  },
  twitter: { card: 'summary_large_image', title: 'Cloud Native Mental Model Lab', description: 'See. Predict. Understand.', images: ['/og.png'] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable}`}><LocaleProvider><ProgressProvider>{children}</ProgressProvider></LocaleProvider></body>
    </html>
  );
}
