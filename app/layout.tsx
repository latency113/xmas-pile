import type { Metadata, Viewport } from 'next';
import { Kanit, Press_Start_2P } from 'next/font/google';
import './globals.css';

const pixel = Press_Start_2P({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-pixel',
  display: 'swap',
});

const thai = Kanit({
  weight: ['400', '500', '600'],
  subsets: ['thai', 'latin'],
  variable: '--font-thai',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'XMAS PILE — วางของขวัญด้วยกัน',
  description:
    'เว็บคริสต์มาสสไตล์ 8-bit ที่ทุกคนช่วยกันเอาของขวัญมาวางใต้ต้นคริสต์มาส พร้อมอัปเดตแบบเรียลไทม์',
};

export const viewport: Viewport = {
  themeColor: '#070b1c',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className={`${pixel.variable} ${thai.variable}`}>{children}</body>
    </html>
  );
}
