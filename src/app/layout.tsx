import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../styles.css';

// Next uses this metadata for the browser tab and page description.
export const metadata: Metadata = {
  title: 'Job tracker',
  description: 'Keep each role in one place, from the first save through an offer.',
};

// This shared layout wraps every route in the app's HTML document.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
