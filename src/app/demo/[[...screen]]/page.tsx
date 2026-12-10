import { notFound } from 'next/navigation';
import DashboardClient from '@/app/(dashboard)/dashboard/dashboard-client';
import CaseManagement from '@/app/(dashboard)/cases/case-management';
import InvestigationClient from '@/app/(dashboard)/cases/[id]/investigation-client';
import FixApproveClient from '@/app/(dashboard)/cases/[id]/fix/fix-approve-client';
import CaseDetail from '@/app/(dashboard)/cases/[id]/detail/case-detail';
import RulesClient from '@/app/(dashboard)/rules/rules-client';
import SettingsPage from '@/app/(dashboard)/settings/page';
import { caseDestination } from '@/lib/frontend/case-navigation';
import { portfolioCases } from '@/lib/fixtures/portfolio-demo';
import { DemoFeedback } from '../DemoFeedback';

type SearchParams = Record<string, string | string[] | undefined>;

export default async function DemoPage({ params, searchParams }: {
  params: Promise<{ screen?: string[] }>;
  searchParams: Promise<SearchParams>;
}) {
  const { screen = [] } = await params;
  const [view, id, tab] = screen;
  if (screen.length < 2) {
    switch (view) {
      case undefined:
      case 'dashboard': {
        const { view: target } = await searchParams;
        return <DashboardClient initialQuery="" selectionTarget={caseDestination(Array.isArray(target) ? target[0] : target)}/>;
      }
      case 'feedback': return <DemoFeedback/>;
      case 'cases': return <CaseManagement query="" status="" channel="" sort="" page=""/>;
      case 'settings': return <SettingsPage/>;
      case 'rules': {
        const { caseId } = await searchParams;
        return <RulesClient caseId={portfolioCases.find(item => item.case.id === caseId)?.case.id ?? null}/>;
      }
    }
  }
  if (view === 'cases' && screen.length <= 3 && portfolioCases.some(item => item.case.id === id)) {
    if (tab === undefined) return <InvestigationClient caseId={id}/>;
    if (tab === 'detail') return <CaseDetail caseId={id}/>;
    if (tab === 'fix') return <FixApproveClient caseId={id}/>;
  }
  notFound();
}
