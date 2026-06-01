import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FixFlow',
  description: 'Smart appliance repair service marketplace foundation',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
