'use client';

import Link from 'next/link';
import { useDemoData, useDemoHref } from '@/components/reloop-ui/DemoData';
import { SavedCaseIdentity } from '@/components/reloop-ui/SavedCaseIdentity';
import { useWorkspace } from '@/components/reloop-ui/WorkspaceProviders';
import { PageHeading, WorkspaceShell } from '@/components/reloop-ui/WorkspaceShell';
import { platformLabel } from '@/lib/config/platforms';

export function DemoFeedback() {
  const { locale } = useWorkspace();
  const href = useDemoHref();
  const data = useDemoData();
  const bundle = data?.cases.find(item => item.case.id === data.selectedId);
  if (!bundle) return null;
  const zh = locale === 'zh-CN';
  const title = zh ? '反馈收件箱' : 'Feedback inbox';

  return <WorkspaceShell title={title}><div className="page">
    <PageHeading title={title} description={zh ? '查看示例案例的原始反馈和商家指令。' : 'View the original feedback and merchant instructions from a sample case.'}
      actions={<Link className="btn btn-primary btn-sm" href={href(`/cases/${bundle.case.id}`)}>{zh ? '打开核验' : 'Open investigation'}</Link>}/>
    <SavedCaseIdentity caseRecord={bundle.case} product={bundle.product} locale={locale} readOnly/>
    <div className="dashboard-grid">
      <section className="card card-pad">
        <h2 className="card-title">{zh ? '客户反馈（未核实）' : 'Customer feedback (unverified)'}</h2>
        <p className="transcript">{bundle.case.feedbackText}</p>
        <p className="muted">{platformLabel(bundle.case.channel, locale)} · {bundle.case.feedbackLocale}</p>
      </section>
      <section className="card card-pad">
        <h2 className="card-title">{zh ? '商家指令' : 'Merchant instruction'}</h2>
        <p className="compare-text">{bundle.case.merchantInstruction}</p>
        <p className="muted">{bundle.case.merchantLocale}</p>
      </section>
    </div>
    <p className="api-notice">{zh ? '作品集演示中无法新建案例、登记商品、翻译或转录语音。' : 'Creating cases, registering products, translation and transcription are unavailable in the portfolio demo.'}</p>
  </div></WorkspaceShell>;
}
