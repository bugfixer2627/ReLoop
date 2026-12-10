import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { DemoDataProvider } from '@/components/reloop-ui/DemoData';
import { portfolioCases } from '@/lib/fixtures/portfolio-demo';

export const metadata: Metadata = { title: 'ReLoop AI | Portfolio demo' };

export default function DemoLayout({ children }: { children: ReactNode }) {
  return <DemoDataProvider cases={portfolioCases}>{children}</DemoDataProvider>;
}
