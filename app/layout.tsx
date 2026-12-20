import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: "Rome's World | Soccer, Family & Fun",
  description: "Rome's soccer corner of the internet. Play Head Soccer, celebrate the game, and have fun.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
