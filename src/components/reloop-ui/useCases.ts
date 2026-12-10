'use client';

import { useEffect, useState } from 'react';
import { loadCasePage } from '@/lib/frontend/api-client';
import { requestMessage } from '@/lib/frontend/request-message';
import { caseListQuerySchema } from '@/lib/contracts';
import { creationSeries, filterCases } from '@/lib/frontend/case-list';
import { useDemoData } from './DemoData';
import { useWorkspace } from './WorkspaceProviders';

export function useCases(query = 'page=1') {
  const { accessToken, locale, demo } = useWorkspace();
  const sample = useDemoData();
  const [result, setResult] = useState<{ token: string; query: string; data?: Awaited<ReturnType<typeof loadCasePage>>; error?: unknown } | null>(null);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    if (demo || !accessToken) return;
    let active = true;
    loadCasePage(accessToken, query).then((data) => { if (active) setResult({ token: accessToken, query, data }); })
      .catch((error: unknown) => { if (active) setResult({ token: accessToken, query, error }); });
    return () => { active = false; };
  }, [accessToken, query, reload, demo]);
  if (demo) {
    const all = sample?.cases.map(bundle => bundle.case) ?? [];
    const request = caseListQuerySchema.parse(Object.fromEntries(new URLSearchParams(query)));
    const filtered = filterCases(all, { query: request.q, status: request.status, channel: request.channel, sort: request.sort });
    const pageSize = 25;
    const cases = filtered.slice((request.page - 1) * pageSize, request.page * pageSize);
    const counts = { open: 0, pending_review: 0, clear: 0 };
    for (const item of filtered) counts[item.status]++;
    const lastDate = all.map(item => item.createdAt).sort().at(-1) ?? '2026-12-09';
    return { cases, loading: false, error: null, retry: () => {}, pageInfo: {
      cases, page: request.page, pageSize, total: filtered.length, counts, intake: creationSeries(filtered, 90, new Date(lastDate)),
    } };
  }
  const current = result?.token === accessToken && result.query === query ? result : null;
  return { cases: current?.data?.cases ?? [], pageInfo: current?.data, loading: !current, error: current?.error ? requestMessage(current.error, locale, 'case') : null,
    retry: () => { setResult(null); setReload((n) => n + 1); } };
}
