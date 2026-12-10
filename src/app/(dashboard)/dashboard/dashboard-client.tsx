'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PageHeading, WorkspaceShell } from '@/components/reloop-ui/WorkspaceShell';
import { useDemoData, useDemoHref } from '@/components/reloop-ui/DemoData';
import { useWorkspace } from '@/components/reloop-ui/WorkspaceProviders';
import { useCases } from '@/components/reloop-ui/useCases';
import { CaseTable } from '@/components/reloop-ui/CaseTable';
import { Unavailable } from '@/components/reloop-ui/Unavailable';
import { creationSeries } from '@/lib/frontend/case-list';
import { caseHref, type CaseDestination } from '@/lib/frontend/case-navigation';

export default function DashboardClient({ initialQuery: liveQuery, selectionTarget }: { initialQuery: string; selectionTarget?: CaseDestination }) {
  const { locale, demo } = useWorkspace();
  const href = useDemoHref();
  const sample = useDemoData();
  const initialQuery = sample?.search ?? liveQuery;
  const query = new URLSearchParams({ page: '1', q: initialQuery.trim().slice(0, 200) });
  const { cases, loading, error, retry, pageInfo } = useCases(query.toString());
  const [period, setPeriod] = useState(30);
  const zh = locale === 'zh-CN';
  const rows = selectionTarget || initialQuery ? cases : cases.slice(0, 5);
  const countsByDay = new Map(pageInfo?.intake?.map(({ date, count }) => [date, count]));
  const sampleEnd = demo ? pageInfo?.intake?.at(-1)?.date : undefined;
  const recentEvents = sample?.cases.flatMap(bundle => bundle.audit).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);
  const series = creationSeries([], period, sampleEnd ? new Date(sampleEnd) : new Date()).map(({ date }) => ({ date, count: countsByDay.get(date) ?? 0 }));
  const max = Math.max(1, ...series.map((d) => d.count));
  const title = selectionTarget ? (selectionTarget === 'fix' ? (zh ? '选择案例以修订与审核' : 'Choose a case to fix & approve') : (zh ? '选择案例以核验' : 'Choose a case to investigate')) : (zh ? '案例工作台' : 'Case overview');
  const metricValue = (value: number) => loading ? '—' : error ? (zh ? '未知' : 'Unknown') : new Intl.NumberFormat(locale).format(value);
  const metrics = [
    [zh ? '全部案例' : 'All cases', Object.values(pageInfo?.counts ?? {}).reduce((all, count) => all + count, 0)],
    [zh ? '处理中' : 'In progress', pageInfo?.counts?.open ?? 0],
    [zh ? '等待审核' : 'Pending review', pageInfo?.counts?.pending_review ?? 0],
    [zh ? '已解决' : 'Clear', pageInfo?.counts?.clear ?? 0],
  ] as const;
  return <WorkspaceShell title={title} searchQuery={initialQuery} selectionTarget={selectionTarget}><div className="page">
    <PageHeading title={title} description={selectionTarget ? (demo ? (zh ? '选择一个示例案例。' : 'Open a sample case below.') : (zh ? '打开下方已保存案例，或新建案例。' : 'Open a saved case below, or create a new case.')) : (zh ? '从客户反馈到证据核验，让每一步都有据可查。' : 'A clearer picture of the customer cases that need your attention.')} actions={demo ? <Link className="btn btn-primary btn-sm" href={href('/feedback')}>{zh ? '查看示例反馈' : 'View sample feedback'}</Link> : <>{!selectionTarget && <button className="btn btn-soft btn-sm" disabled aria-describedby="report-unavailable">{zh ? '导出报告' : 'Export report'}</button>}<Link className="btn btn-primary btn-sm" href="/feedback">{zh ? '新建案例' : 'New case'}</Link></>}/>
    {!demo && !selectionTarget && <p id="report-unavailable" className="muted">{zh ? '可在「案例管理」中导出案例。' : 'Export cases from Case Management.'}</p>}
    <div className="metrics-grid">{metrics.map(([label, count], i) => <div key={label} className={`card metric-card ${i === 2 ? 'metric-accent' : ''}`}><div className="metric-label">{label}</div><div className="metric-value">{metricValue(count)}</div><span className="muted">{zh ? '已读取案例' : 'Loaded cases'}</span></div>)}</div>
    {!selectionTarget && !initialQuery && <div className="dashboard-grid overview-insights">
      <section className="card card-pad"><div className="card-title-row"><h2 className="card-title">{zh ? '案例创建趋势' : 'Case intake'}</h2><div className="toolbar-left" role="group" aria-label={zh ? '统计时间段' : 'Chart period'}>{[30, 90].map((days) => <button type="button" key={days} className={`tab ${days === period ? 'active' : ''}`} aria-pressed={days === period} onClick={() => setPeriod(days)}>{days} {zh ? '天' : 'days'}</button>)}</div></div>
        <p className="muted">{zh ? (demo ? '按 UTC 日期展示示例案例。' : '按 UTC 日期统计工作区案例。') : demo ? 'Sample case intake ending on the latest sample date (UTC).' : 'Workspace cases created per UTC date.'}</p>
        {loading || error ? <p className="api-state">{loading ? (zh ? '正在读取…' : 'Loading…') : (zh ? '趋势暂不可用' : 'Chart unavailable')}</p> : <><div className="intake-chart" role="img" aria-label={zh ? '案例创建数量柱状图，详细数据见下方表格' : 'Case creation counts; exact values in the table below'}>{series.map((d) => <div className="intake-column" key={d.date} title={`${d.date}: ${d.count}`}><span style={{ height: `${d.count / max * 100}%` }}/></div>)}</div><div className="chart-axis"><span>{series[0].date}</span><span>{series.at(-1)?.date}</span></div><details><summary>{zh ? '查看每日数量' : 'View daily counts'}</summary><div className="chart-data"><table className="data-table"><thead><tr><th>{zh ? '日期 (UTC)' : 'Date (UTC)'}</th><th>{zh ? '案例数' : 'Cases'}</th></tr></thead><tbody>{series.map((d) => <tr key={d.date}><td>{d.date}</td><td>{d.count}</td></tr>)}</tbody></table></div></details></>}
      </section>
      <section className="card card-pad"><h2 className="card-title">{zh ? '最近活动' : 'Recent activity'}</h2>{recentEvents ? <ul className="demo-activity">{recentEvents.map(event => <li key={event.id}><Link className="card-link" href={href(`/cases/${event.caseId}/detail`)}>{event.caseId.slice(0, 8)}</Link> · {event.action.replaceAll('_', ' ')}</li>)}</ul> : <Unavailable title={zh ? '全局活动暂不可用' : 'Workspace activity unavailable'}>{zh ? '当前接口没有提供全局审计活动。打开具体案例查看已保存的任务和审核记录。' : 'The current API does not provide a global audit feed. Open a case to inspect its persisted tasks and review events.'}</Unavailable>}<Link className="card-link" href={href('/cases')}>{zh ? '浏览全部案例' : 'Browse all cases'}</Link><div className="complaint-tip"><h3>{zh ? '处理反馈的小提示' : 'Complaint tips'}</h3><p>{zh ? '保留客户原话，先核对证据，再准备回复。客户描述的体验不等同于已确认的产品缺陷。' : 'Keep the original message, check the evidence, then prepare a reply. A reported experience is not a confirmed product defect.'}</p></div></section>
    </div>}
    <section className="card card-pad case-list-panel"><div className="card-title-row"><h2 className="card-title">{selectionTarget ? (zh ? '选择已保存案例' : 'Choose a saved case') : (zh ? '最近客户案例' : 'Recent customer cases')}</h2><Link className="card-link" href={href(initialQuery && !demo ? `/cases?${query}` : '/cases')}>{initialQuery && !demo ? (zh ? '查看所有匹配案例' : 'All matching cases') : (zh ? '全部案例' : 'All cases')}</Link></div>
      {loading && <p className="api-state" role="status">{zh ? '正在读取已保存案例…' : 'Loading saved cases…'}</p>}
      {error && <div className="api-error" role="alert"><p>{error}</p><button className="btn btn-soft btn-sm" onClick={retry}>{zh ? '重试' : 'Retry'}</button></div>}
      {!loading && !error && (rows.length ? <CaseTable cases={rows} locale={locale} href={selectionTarget ? (id) => href(caseHref(id, selectionTarget)) : undefined}/> : <div className="empty-state"><strong>{initialQuery ? (zh ? '没有符合搜索条件的案例。' : 'No cases match this search.') : (zh ? '暂无已保存案例。' : 'No saved cases yet.')}</strong><Link href={href(demo ? '/cases' : '/feedback')} className="card-link">{demo ? (zh ? '浏览示例案例' : 'Browse sample cases') : (zh ? '新建案例' : 'New case')}</Link></div>)}
    </section>
  </div></WorkspaceShell>;
}
