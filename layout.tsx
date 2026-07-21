import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mass Balance',
  description: 'Персональный планировщик питания, воды, добавок и тренировок'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
