'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useDemoData, useDemoHref } from './DemoData';
import { useWorkspace } from './WorkspaceProviders';
import { Brand } from './Brand';
import { Icon } from './icons';
import { rememberCase, useSelectedCase } from './useSelectedCase';
import { caseHref, navigationCaseId, type CaseDestination } from '@/lib/frontend/case-navigation';

const labels = {
  'en-US': {
    overview: 'Overview', feedback: 'Feedback inbox', investigation: 'Claim investigation',
    fix: 'Fix & approve', menu: 'Menu', quickCreate: 'Create', newCase: 'New customer case',
    openInvestigation: 'Open current investigation', openWorkspace: 'Open fix workspace',
    search: 'Search cases', language: 'Switch interface language', closeNavigation: 'Close navigation', skip: 'Skip to main content', unknown: 'Unknown', workspace: 'ReLoop workspace',
    access: 'Signed-in workspace', signOut: 'Sign out', signInTitle: 'Workspace sign-in required',
    signInCopy: 'Sign in with your workspace email and password to load saved cases.', signInAction: 'Sign in',
  },
  'zh-CN': {
    overview: '工作台', feedback: '反馈收件箱', investigation: '承诺核验',
    fix: '修订与审核', menu: '菜单', quickCreate: '创建', newCase: '新建客户案例',
    openInvestigation: '打开当前核验', openWorkspace: '打开修订工作区',
    search: '搜索案例', language: '切换界面语言', closeNavigation: '关闭导航', skip: '跳转到主要内容', unknown: '未知', workspace: 'ReLoop 工作台',
    access: '已登录工作区', signOut: '退出工作区', signInTitle: '请登录工作区',
    signInCopy: '使用工作区邮箱和密码登录以读取已保存案例。', signInAction: '登录',
  },
} as const;

export function WorkspaceShell({ children, title, searchQuery = '', selectionTarget }: { children: ReactNode; title: string; searchQuery?: string; selectionTarget?: CaseDestination }) {
  const routePath = usePathname();
  const demoData = useDemoData();
  const router = useRouter();
  const { accessToken, authReady, clearAccessToken, locale, toggleLocale, compact, demo } = useWorkspace();
  const href = useDemoHref();
  const pathname = demo ? (routePath.slice('/demo'.length) || '/dashboard') : routePath;
  const selectedCaseId = useSelectedCase();
  const demoNotice = locale === 'zh-CN' ? '作品集演示 · 示例数据 · 实时服务已停用' : 'Portfolio demo · Sample data · Live services disabled';
  const exitDemo = locale === 'zh-CN' ? '退出演示' : 'Exit demo';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);
  const quickRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const wasMobileOpen = useRef(false);
  const text = labels[locale];
  const routeCaseId = pathname.match(/^\/cases\/([^/]+)/)?.[1];
  const caseId = navigationCaseId(pathname, demo ? demoData?.selectedId ?? null : selectedCaseId);
  const isFix = pathname.endsWith('/fix');
  const isDetail = pathname.endsWith('/detail');
  const isDashboard = pathname === '/dashboard';
  const nav = [
    { href: '/dashboard', label: text.overview, icon: 'grid', active: pathname === '/dashboard' && !selectionTarget },
    { href: '/feedback', label: text.feedback, icon: 'inbox', active: pathname === '/feedback' },
    { href: '/cases', label: locale === 'zh-CN' ? '案例管理' : 'Case management', icon: 'file', active: pathname === '/cases' || Boolean(routeCaseId && isDetail) },
    { href: caseHref(caseId, 'investigation'), label: text.investigation, icon: 'search', active: selectionTarget === 'investigation' || Boolean(routeCaseId && !isFix && !isDetail) },
    { href: caseHref(caseId, 'fix'), label: text.fix, icon: 'shield', active: selectionTarget === 'fix' || Boolean(routeCaseId && isFix) },
    { href: caseId ? `/rules?caseId=${caseId}` : '/rules', label: locale === 'zh-CN' ? '规则与来源' : 'Rules & sources', icon: 'globe', active: pathname === '/rules' },
  ];

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (!toolsRef.current?.contains(event.target)) { setProfileOpen(false); setNotificationsOpen(false); }
      if (!quickRef.current?.contains(event.target)) setQuickOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      sidebarRef.current?.querySelector<HTMLElement>('a[href], button:not(:disabled)')?.focus();
    } else if (wasMobileOpen.current) {
      menuButtonRef.current?.focus();
    }
    wasMobileOpen.current = mobileOpen;
  }, [mobileOpen]);

  function handleDrawerKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      setMobileOpen(false);
      return;
    }
    if (event.key !== 'Tab' || !sidebarRef.current) return;

    const focusable = Array.from(sidebarRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])',
    )).filter((element) => element.getClientRects().length > 0);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (!first || !last) {
      event.preventDefault();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  async function signOut() {
    if (demo) return;
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    setMobileOpen(false);
    rememberCase(null);
    clearAccessToken();
    router.replace('/login');
  }

  if (authReady === false) {
    return <div className="reloop-ui"><main className="workspace-access-required"><Brand/><p>{locale === 'zh-CN' ? '正在验证工作区…' : 'Checking workspace session…'}</p></main></div>;
  }

  if (!accessToken && !demoData) {
    return (
      <div className="reloop-ui">
        <main className="workspace-access-required">
          <Brand />
          <h1>{text.signInTitle}</h1>
          <p>{text.signInCopy}</p>
          <Link className="btn btn-primary" href="/login">{text.signInAction}<Icon name="arrow" size={15}/></Link>
        </main>
      </div>
    );
  }

  return (
    <div className={`reloop-ui ${demo ? 'demo-workspace' : ''} ${collapsed ? 'sidebar-collapsed' : ''} ${compact ? 'compact-display' : ''}`}>
      <div className="app-shell">
        <a className="workspace-skip" href="#workspace-main" inert={mobileOpen}>{text.skip}</a>
        {mobileOpen && <button className="sidebar-backdrop" type="button" aria-label={text.closeNavigation} onClick={() => setMobileOpen(false)} />}
        <aside
          ref={sidebarRef}
          className={`sidebar ${mobileOpen ? 'open' : ''}`}
          role={mobileOpen ? 'dialog' : undefined}
          aria-modal={mobileOpen || undefined}
          aria-label={mobileOpen ? text.menu : undefined}
          onKeyDown={mobileOpen ? handleDrawerKeyDown : undefined}
        >
          <Brand dark />
          <div className="sidebar-label">{text.menu}</div>
          <nav className="side-nav" aria-label={text.menu}>
            {nav.map((item) => (
              <Link key={`${item.label}-${item.href}`} data-nav={item.icon} href={href(item.href)} onClick={() => setMobileOpen(false)} className={`side-link ${item.active ? 'active' : ''}`} aria-current={item.active ? 'page' : undefined} title={collapsed ? item.label : undefined}>
                <span className="nav-icon"><Icon name={item.icon} size={17}/></span><span className="side-text">{item.label}</span>
              </Link>
            ))}
          </nav>
          <div className="sidebar-mobile-actions">
            <Link className="sidebar-action" href={href('/settings')} onClick={() => setMobileOpen(false)}>{locale === 'zh-CN' ? '设置' : 'Settings'}</Link>
            <button className="sidebar-action" type="button" onClick={toggleLocale} aria-label={text.language}>{locale === 'en-US' ? '中文' : 'English'}</button>
            {demo ? <Link className="sidebar-action" href="/login">{exitDemo}</Link> : <button className="sidebar-action" type="button" onClick={signOut}>{text.signOut}</button>}
          </div>
          <div className="sidebar-bottom"><strong>{text.workspace}</strong><span>{demo ? demoNotice : text.access}</span></div>
        </aside>
        <main className="main-area" inert={mobileOpen}>
          <header className="topbar">
            <div className="navbar-left">
              <button className="icon-btn desktop-toggle" aria-label={locale === 'zh-CN' ? '折叠导航' : 'Collapse navigation'} aria-expanded={!collapsed} onClick={() => setCollapsed((value) => !value)}><Icon name="menu" size={17}/></button>
              <button ref={menuButtonRef} className="icon-btn mobile-menu" aria-label={text.menu} aria-expanded={mobileOpen} aria-haspopup="dialog" onClick={() => setMobileOpen((value) => !value)}><Icon name="menu" size={19}/></button>
              <Brand compact className="mobile-brand"/>
              {!demo && <div className="quick-wrap" ref={quickRef} onKeyDown={(event) => { if (event.key === 'Escape') { setQuickOpen(false); quickRef.current?.querySelector('button')?.focus(); } }}>
                <button className="quick-create" aria-expanded={quickOpen} aria-controls="quick-create-links" onClick={() => setQuickOpen((value) => !value)}><Icon name="plus" size={14}/>{text.quickCreate}</button>
                {quickOpen && <div className="quick-menu" id="quick-create-links"><Link href="/feedback" onClick={() => setQuickOpen(false)}>{text.newCase}</Link>{caseId && <Link href={isFix ? `/cases/${caseId}` : `/cases/${caseId}/fix`} onClick={() => setQuickOpen(false)}>{isFix ? text.openInvestigation : text.openWorkspace}</Link>}<Link href="/cases" onClick={() => setQuickOpen(false)}>{locale === 'zh-CN' ? '浏览全部案例' : 'Browse all cases'}</Link></div>}
              </div>}
            </div>
            <form key={isDashboard ? searchQuery : 'no-query'} className={`navbar-search ${isDashboard ? 'dashboard-search' : ''}`} role="search" onSubmit={(event) => { event.preventDefault(); const query = new FormData(event.currentTarget).get('q')?.toString() ?? ''; if (demoData) { demoData.setSearch(query.trim().slice(0, 200)); if (!isDashboard) router.push(href('/dashboard')); } else { router.push(`/dashboard?q=${encodeURIComponent(query)}${selectionTarget ? `&view=${selectionTarget}` : ''}`); } }}>
              <input name="q" autoComplete="off" defaultValue={isDashboard ? searchQuery : ''} placeholder={`${text.search}…`} aria-label={text.search}/><button className="icon-btn" aria-label={text.search} type="submit"><Icon name="search" size={16}/></button>
            </form>
            <div className="topbar-tools" ref={toolsRef}>
              <button className="language" type="button" onClick={toggleLocale} aria-label={text.language}>{locale === 'en-US' ? '中文' : 'EN'}</button>
              {!demo && <details className="workspace-popover" open={notificationsOpen} onToggle={(event) => setNotificationsOpen(event.currentTarget.open)} onKeyDown={(event) => { if (event.key === 'Escape') { setNotificationsOpen(false); event.currentTarget.querySelector('summary')?.focus(); } }}><summary className="icon-btn" aria-label={locale === 'zh-CN' ? '通知' : 'Notifications'}><Icon name="bell" size={18}/></summary><div className="workspace-popover-panel" role="status"><strong>{locale === 'zh-CN' ? '通知暂不可用' : 'Notifications unavailable'}</strong><p>{locale === 'zh-CN' ? '当前工作区未提供通知记录。' : 'Notification records are not available for this workspace.'}</p></div></details>}
              <details className="workspace-popover profile-control" open={profileOpen} onToggle={(event) => setProfileOpen(event.currentTarget.open)} onKeyDown={(event) => { if (event.key === 'Escape') { setProfileOpen(false); event.currentTarget.querySelector('summary')?.focus(); } }}><summary>{locale === 'zh-CN' ? '工作区' : 'Workspace'} <span aria-hidden="true">⌄</span></summary><div className="workspace-popover-panel"><strong>{text.workspace}</strong><small>{demo ? demoNotice : text.access}</small><Link href={href('/settings')} onClick={() => setProfileOpen(false)}>{locale === 'zh-CN' ? '设置' : 'Settings'}</Link>{demo ? <Link href="/login">{exitDemo}</Link> : <button className="workspace-sign-out" type="button" onClick={signOut}>{text.signOut}</button>}</div></details>
            </div>
          </header>
          <div className={demo ? 'workspace-context demo-context' : 'workspace-context'}><span>{title}</span><span className="demo-indicator"><i/>{demo ? demoNotice : text.access}</span>{demo && <Link className="card-link demo-exit" href="/login">{exitDemo}</Link>}</div>
          <div id="workspace-main" tabIndex={-1}>{children}</div>
        </main>
      </div>
    </div>
  );
}

export function PageHeading({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow"><span className="eyebrow-dot"/>{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{actions && <div className="heading-actions">{actions}</div>}</div>;
}

export function StatusBadge({ status }: { status: 'risk' | 'review' | 'safe' | 'neutral' }) {
  const labels = { risk: 'High risk', review: 'Needs review', safe: 'Clear', neutral: 'In progress' };
  return <span className={`badge badge-${status}`}><i className="badge-dot"/>{labels[status]}</span>;
}

export function CaseStatusBadge({ status, locale = 'en-US' }: { status: 'open' | 'pending_review' | 'clear'; locale?: 'en-US' | 'zh-CN' }) {
  const labels = locale === 'zh-CN'
    ? { open: '待处理', pending_review: '等待审核', clear: '已解决' } as const
    : { open: 'Open', pending_review: 'Pending review', clear: 'Clear' } as const;
  const variant = status === 'clear' ? 'safe' : status === 'pending_review' ? 'review' : 'neutral';
  return <span className={`badge badge-${variant}`}><i className="badge-dot"/>{labels[status]}</span>;
}
