import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  Bell,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  FileBarChart2,
  Info,
  LayoutDashboard,
  Monitor,
  Network as NetworkIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings as SettingsIcon,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ScanDialog from './components/ScanDialog';
import { Badge, Button, DeviceIcon, Modal, SearchInput } from './components/ui';
import { cx, relativeTime } from './lib/utils';
import Devices from './pages/Devices';
import Network from './pages/Network';
import Overview from './pages/Overview';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Threats from './pages/Threats';
import { useDemo } from './store/DemoContext';
import type { Page } from './types';

const nav: { id: Page; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'threats', label: 'Threats', icon: ShieldAlert },
  { id: 'network', label: 'Network', icon: NetworkIcon },
  { id: 'devices', label: 'Devices', icon: Monitor },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];
function getPage() {
  const value = location.hash.replace('#', '').split('?')[0];
  return nav.some((n) => n.id === value) ? (value as Page) : 'overview';
}
function savedCollapsed() {
  try {
    return localStorage.getItem('netshield-sidebar-collapsed') === 'true';
  } catch {
    return false;
  }
}
export default function App() {
  const { data, loading, storageError, dismissStorageError, toasts, dismissToast } = useDemo();
  const [page, setPage] = useState<Page>(getPage);
  const [route, setRoute] = useState(location.hash);
  const [collapsed, setCollapsed] = useState(savedCollapsed);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scan, setScan] = useState(false);
  const [help, setHelp] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [popover, setPopover] = useState<'notifications' | 'profile' | null>(null);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 640px)').matches);
  const [readNotifications, setReadNotifications] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('netshield-read-notifications') || '[]');
      return Array.isArray(saved) ? saved.filter((id: unknown) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  });
  const popoverRef = useRef<HTMLDivElement>(null);
  const navigate = (next: Page, query?: string) => {
    location.hash = query ? `${next}?search=${encodeURIComponent(query)}` : next;
    setMobileMenu(false);
    setPopover(null);
  };
  useEffect(() => {
    const onHash = () => {
      setPage(getPage());
      setRoute(location.hash);
      setMobileMenu(false);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    document.title = `${nav.find((n) => n.id === page)?.label} — NetShield X`;
  }, [page]);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 640px)');
    const update = () => {
      setIsMobile(media.matches);
      setMobileMenu(false);
    };
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    const reset = () => setReadNotifications([]);
    window.addEventListener('netshield-demo-reset', reset);
    return () => window.removeEventListener('netshield-demo-reset', reset);
  }, []);
  useEffect(() => {
    if (mobileMenu) document.querySelector<HTMLElement>('.sidebar .nav-link.active')?.focus();
  }, [mobileMenu]);
  useEffect(() => {
    try {
      localStorage.setItem('netshield-sidebar-collapsed', String(collapsed));
    } catch {
      /* Session state remains available. */
    }
  }, [collapsed]);
  useEffect(() => {
    try {
      localStorage.setItem('netshield-read-notifications', JSON.stringify(readNotifications));
    } catch {
      /* Session state remains available. */
    }
  }, [readNotifications]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((s) => !s);
        setPopover(null);
      }
      if (e.key === 'Escape') {
        setPopover(null);
        setMobileMenu(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    if (!popover) return;
    const close = (e: MouseEvent) => {
      if (!popoverRef.current?.contains(e.target as Node)) setPopover(null);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [popover]);
  useEffect(() => {
    document.documentElement.style.setProperty(
      '--accent',
      { cyan: '#25c8df', violet: '#a597f5', green: '#63d4a7' }[data.preferences.accent],
    );
    document.documentElement.style.setProperty(
      '--accent-rgb',
      { cyan: '37,200,223', violet: '165,151,245', green: '99,212,167' }[data.preferences.accent],
    );
    document.documentElement.classList.toggle('reduced-motion', data.preferences.reducedMotion);
  }, [data.preferences.accent, data.preferences.reducedMotion]);
  const active = data.threats.filter((t) => t.status === 'active');
  const notifications = active.filter(
    (t) => !data.preferences.criticalOnly || t.severity === 'critical',
  );
  const unread = notifications.filter((t) => !readNotifications.includes(t.id));
  const currentNav = nav.find((n) => n.id === page)!;
  const initials =
    data.preferences.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0])
      .join('')
      .toUpperCase() || 'NX';
  const q = search.trim().toLowerCase();
  const searchPages = nav.filter((n) => n.label.toLowerCase().includes(q));
  const searchDevices = q
    ? data.devices.filter((d) => `${d.name} ${d.ip} ${d.os}`.toLowerCase().includes(q)).slice(0, 4)
    : [];
  const searchThreats = q
    ? data.threats
        .filter((t) => `${t.name} ${t.id} ${t.source}`.toLowerCase().includes(q))
        .slice(0, 4)
    : [];
  const searchNavigate = (next: Page, query?: string) => {
    navigate(next, query);
    setSearchOpen(false);
    setSearch('');
  };
  return (
    <div
      className={cx(
        'app',
        collapsed && 'sidebar-collapsed',
        mobileMenu && 'mobile-menu-open',
        data.preferences.compactMode && 'compact',
      )}
    >
      <a
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main-content')?.focus();
          document.getElementById('main-content')?.scrollIntoView();
        }}
        className="sr-only focus:not-sr-only fixed left-4 top-4 z-[250] rounded-md bg-cyan-400 px-4 py-2 text-sm text-slate-950"
      >
        Skip to content
      </a>
      {mobileMenu && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileMenu(false)}
        />
      )}
      <aside className="sidebar" aria-label="Main navigation">
        <a className="brand" href="#overview" aria-label="NetShield X home">
          <div className="brand-icon">
            <ShieldCheck size={35} strokeWidth={1.6} />
          </div>
          <div className="brand-text">
            <div className="brand-name">
              NetShield<span>X</span>
            </div>
            <div className="brand-subtitle">SECURE. MONITOR. PROTECT.</div>
          </div>
        </a>
        <div className="nav-section-label">WORKSPACE</div>
        <nav>
          {nav.map(({ id, label, icon: Icon }, i) => (
            <div key={id}>
              {i === 5 && <div className="mx-3 mb-4 mt-5 border-t border-slate-800/80" />}
              <a
                href={`#${id}`}
                className={cx('nav-link', page === id && 'active')}
                title={label}
                aria-current={page === id ? 'page' : undefined}
                onClick={() => {
                  setMobileMenu(false);
                  setPopover(null);
                }}
              >
                <Icon size={18} strokeWidth={1.65} />
                <span>{label}</span>
                {id === 'threats' && active.length > 0 && (
                  <span className="nav-count">{active.length}</span>
                )}
              </a>
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="system-card">
            <strong>
              <span className="status-dot" />
              Demo system operational
            </strong>
            <p>All sample services are online</p>
          </div>
          <button className="sidebar-help" onClick={() => setHelp(true)}>
            <CircleHelp size={16} />
            <span>Help & getting started</span>
            <ArrowRight size={13} className="ml-auto" />
          </button>
          <div className="sidebar-version">
            <span>NETSHIELD X</span>
            <span>v1.0.0</span>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button"
              aria-label={
                isMobile ? 'Toggle navigation' : collapsed ? 'Expand sidebar' : 'Collapse sidebar'
              }
              onClick={() => (isMobile ? setMobileMenu((v) => !v) : setCollapsed((v) => !v))}
            >
              {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>
            <div className="breadcrumb">
              <span>Workspace</span>
              <ChevronRight size={12} />
              <b>{currentNav.label}</b>
            </div>
          </div>
          <div className="topbar-right" ref={popoverRef}>
            <button
              className="global-search"
              onClick={() => {
                setSearchOpen(true);
                setPopover(null);
              }}
              aria-label="Search workspace, Control K"
            >
              <Search size={14} />
              <span>Search anything...</span>
              <kbd>⌘ K</kbd>
            </button>
            <span className="demo-badge">
              <Sparkles size={10} />
              Demo mode
            </span>
            <span className="topbar-divider" />
            <div className="relative">
              <button
                className={cx('icon-button', unread.length > 0 && 'notification-button')}
                aria-label={`Notifications, ${unread.length} unread`}
                aria-expanded={popover === 'notifications'}
                onClick={() => setPopover((v) => (v === 'notifications' ? null : 'notifications'))}
              >
                <Bell size={17} />
              </button>
              {popover === 'notifications' && (
                <div className="popover">
                  <div className="popover-header">
                    <span>
                      Security notifications <Badge tone="cyan">{unread.length} new</Badge>
                    </span>
                    <button
                      className="icon-button !h-6 !w-6"
                      title="Mark all as read"
                      aria-label="Mark all notifications as read"
                      onClick={() => setReadNotifications(notifications.map((t) => t.id))}
                    >
                      <CheckCheck size={15} />
                    </button>
                  </div>
                  {notifications.length ? (
                    notifications.slice(0, 4).map((t) => (
                      <button
                        key={t.id}
                        className="popover-row"
                        onClick={() => {
                          setReadNotifications((v) => [...v, t.id]);
                          navigate('threats', t.id);
                        }}
                      >
                        <ShieldAlert
                          size={16}
                          className={
                            readNotifications.includes(t.id) ? 'text-slate-500' : 'text-amber-400'
                          }
                        />
                        <div>
                          <strong>{t.name}</strong>
                          <p>
                            {t.severity} severity · {relativeTime(t.timestamp)}
                          </p>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="p-6 text-center text-xs text-slate-400">
                      You’re all caught up. No active alerts.
                    </div>
                  )}
                  <button
                    className="w-full py-3 text-[10px] text-cyan-400 hover:bg-slate-800"
                    onClick={() => navigate('threats')}
                  >
                    View all threats <ArrowRight size={11} className="ml-1 inline" />
                  </button>
                </div>
              )}
            </div>
            <div className="relative">
              <button
                className="profile-button"
                aria-label="Open profile menu"
                aria-expanded={popover === 'profile'}
                onClick={() => setPopover((v) => (v === 'profile' ? null : 'profile'))}
              >
                <span className="avatar">{initials}</span>
                <ChevronDown size={12} />
              </button>
              {popover === 'profile' && (
                <div className="popover profile-popover">
                  <div className="p-4">
                    <p className="text-xs font-semibold">{data.preferences.name}</p>
                    <p className="mt-1 truncate text-[10px] text-slate-500">
                      {data.preferences.email}
                    </p>
                  </div>
                  <button
                    className="popover-row items-center text-xs"
                    onClick={() => navigate('settings')}
                  >
                    <SettingsIcon size={14} />
                    Profile & preferences
                  </button>
                  <button
                    className="popover-row items-center text-xs"
                    onClick={() => {
                      setPopover(null);
                      setHelp(true);
                    }}
                  >
                    <CircleHelp size={14} />
                    About this demo
                  </button>
                  <div className="p-3 text-center text-[9px] text-slate-500">
                    Local workspace · Demo account
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
        <main id="main-content" className="main-content" tabIndex={-1}>
          {storageError && (
            <div role="alert" className="error-banner">
              <Info size={16} />
              <span className="flex-1">{storageError}</span>
              <button
                className="icon-button"
                aria-label="Dismiss storage error"
                onClick={dismissStorageError}
              >
                <X size={16} />
              </button>
            </div>
          )}
          {loading ? (
            <div role="status" aria-label="Loading dashboard">
              <div className="skeleton mb-3 h-8 w-52" />
              <div className="skeleton mb-8 h-3 w-80 max-w-full" />
              <div className="stats-grid">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="skeleton h-36" />
                ))}
              </div>
              <div className="skeleton h-80" />
              <span className="sr-only">Loading your demo workspace...</span>
            </div>
          ) : (
            <div key={route}>
              {page === 'overview' ? (
                <Overview navigate={navigate} onScan={() => setScan(true)} />
              ) : page === 'threats' ? (
                <Threats />
              ) : page === 'network' ? (
                <Network />
              ) : page === 'devices' ? (
                <Devices />
              ) : page === 'reports' ? (
                <Reports />
              ) : (
                <Settings />
              )}
            </div>
          )}
          <footer className="footer">
            <span>
              <Shield size={11} />
              Built for a more secure tomorrow.
            </span>
            <span>
              <span className="status-dot text-emerald-400" />
              All data and protection actions are simulated <span className="mx-1">·</span>{' '}
              NetShield X © {new Date().getFullYear()}
            </span>
          </footer>
        </main>
      </div>
      <ScanDialog
        open={scan}
        onClose={() => setScan(false)}
        onReview={() => {
          setScan(false);
          navigate('threats');
        }}
      />
      <Modal
        open={help}
        onClose={() => setHelp(false)}
        title="Welcome to NetShield X"
        description="A hands-on demo of a more visible, more secure network."
      >
        <div className="space-y-5">
          {[
            {
              icon: LayoutDashboard,
              title: 'See the bigger picture',
              description:
                'Overview brings together traffic, device health, and security events. Run a simulated scan to review the current sample data.',
            },
            {
              icon: ShieldAlert,
              title: 'Investigate and respond',
              description:
                'Open a threat to review details, resolve it, or simulate blocking its source. Device blocks also affect the network connection list.',
            },
            {
              icon: FileBarChart2,
              title: 'Make the data yours',
              description:
                'Choose a date range in Reports and export the matching data as a CSV. Save preferences or reset the workspace in Settings.',
            },
          ].map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex gap-3">
              <div className="rounded-lg border border-cyan-900/40 bg-cyan-950/20 p-2.5 self-start text-cyan-400">
                <Icon size={19} />
              </div>
              <div>
                <h3 className="text-xs font-semibold">{title}</h3>
                <p className="mt-2 text-xs leading-6 text-slate-400">{description}</p>
              </div>
            </div>
          ))}
          <div className="rounded-lg border border-slate-700 bg-slate-900/70 p-3 text-[11px] leading-6 text-slate-400">
            <Info size={13} className="mr-1 inline text-cyan-400" />
            This app uses mock data stored in your browser. Scans and protection controls are
            simulations. No real devices are monitored.
          </div>
          <div className="flex justify-end">
            <Button variant="primary" onClick={() => setHelp(false)}>
              Got it <Check size={14} />
            </Button>
          </div>
        </div>
      </Modal>
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search your workspace"
        description="Find a page, connected device, or security event."
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search pages, devices, threats..."
        />
        <div className="search-results">
          {searchPages.map((n) => (
            <button className="search-result" key={n.id} onClick={() => searchNavigate(n.id)}>
              <n.icon size={17} className="text-cyan-400" />
              <span>
                {n.label}
                <small>Workspace page</small>
              </span>
              <ArrowRight size={13} className="text-slate-500" />
            </button>
          ))}
          {searchDevices.map((d) => (
            <button
              className="search-result"
              key={d.id}
              onClick={() => searchNavigate('devices', d.ip)}
            >
              <DeviceIcon type={d.type} size={17} className="text-cyan-400" />
              <span>
                {d.name}
                <small>
                  {d.ip} · {d.os}
                </small>
              </span>
              <ArrowRight size={13} className="text-slate-500" />
            </button>
          ))}
          {searchThreats.map((t) => (
            <button
              className="search-result"
              key={t.id}
              onClick={() => searchNavigate('threats', t.id)}
            >
              <ShieldAlert size={17} className="text-amber-400" />
              <span>
                {t.name}
                <small>
                  {t.id} · {t.source}
                </small>
              </span>
              <ArrowRight size={13} className="text-slate-500" />
            </button>
          ))}
          {!searchPages.length && !searchDevices.length && !searchThreats.length && (
            <p className="py-8 text-center text-xs text-slate-400">
              No results for “{search}”. Try a device name, IP, or threat.
            </p>
          )}
        </div>
        <div className="mt-5 border-t border-slate-700/60 pt-4 text-[10px] text-slate-500">
          Use Tab to navigate · Enter to open · Esc to close
        </div>
      </Modal>
      <div className="toast-container" aria-live="polite" aria-atomic="false">
        {toasts
          .filter((t) => data.preferences.pushAlerts || t.type === 'error')
          .map((t) => (
            <div
              className={`toast ${t.type}`}
              role={t.type === 'error' ? 'alert' : 'status'}
              key={t.id}
            >
              {t.type === 'error' ? <Info size={18} /> : <CheckCircle2 size={18} />}
              <p>{t.message}</p>
              <button
                className="icon-button !h-6 !w-6"
                aria-label="Dismiss notification"
                onClick={() => dismissToast(t.id)}
              >
                <X size={14} />
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}
