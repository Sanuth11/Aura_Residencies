import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'Aura Residences | A new perspective on living',
  description: 'Explore Aura Residences in an immersive 3D experience.',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
