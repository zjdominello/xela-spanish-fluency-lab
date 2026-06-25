import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Xela Spanish Adaptive App',
  description: 'Daily adaptive Spanish practice built from The Xela Spanish Manual.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
