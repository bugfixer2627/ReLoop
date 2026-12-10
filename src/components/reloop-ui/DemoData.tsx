'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { CaseBundle } from '@/lib/contracts';

type DemoData = {
  cases: CaseBundle[];
  selectedId: string;
  search: string;
  setSearch: (query: string) => void;
  selectCase: (id: string) => void;
};

const DemoDataContext = createContext<DemoData | null>(null);

export function DemoDataProvider({ cases, children }: { cases: CaseBundle[]; children: ReactNode }) {
  const [selectedId, selectCase] = useState(cases[0].case.id);
  const [search, setSearch] = useState('');
  const value = useMemo(() => ({ cases, selectedId, selectCase, search, setSearch }), [cases, selectedId, search]);
  return <DemoDataContext.Provider value={value}>{children}</DemoDataContext.Provider>;
}

const sampleHref = (path: string) => `/demo${path}`;
const originalHref = (path: string) => path;

export function useDemoHref() {
  return useDemoData() ? sampleHref : originalHref;
}

export function useDemoData() {
  return useContext(DemoDataContext);
}
