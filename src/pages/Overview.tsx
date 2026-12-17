import {
  Activity,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Clock3,
  Laptop,
  LockKeyhole,
  Radar,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  TriangleAlert,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Button, PageHeader, Panel } from '../components/ui';
import type { TrafficRange } from '../data/mockData';
import { trafficByRange } from '../data/mockData';
import { cx, deviceHealth, formatNumber, relativeTime } from '../lib/utils';
import { useDemo } from '../store/DemoContext';
import type { Page } from '../types';

const severityColors = { critical: '#f07686', high: '#e7ac62', medium: '#e7cf78', low: '#4bb9d3' };
function Sparkline({ color, variant = 0 }: { color: string; variant?: number }) {
  const points = [21, 22, 18, 23, 15, 18, 13, 16, 7, 14, 8, 11, 3, 8, 5, 9, 2, 6];
  return (
    <svg className="sparkline" viewBox="0 0 102 34" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`spark-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`M0 34 ${points.map((p, i) => `L${i * 6} ${variant === 1 ? p + Math.sin(i) * 8 : p}`).join(' ')} L102 34 Z`}
        fill={`url(#spark-${variant})`}
      />
      <polyline
        points={points
          .map((p, i) => `${i * 6},${variant === 1 ? p + Math.sin(i) * 8 : p}`)
          .join(' ')}
        stroke={color}
        strokeWidth="1.4"
      />
    </svg>
  );
}
function StatCard({
  title,
  value,
  suffix,
  icon,
  color,
  note,
  trend,
  variant,
}: {
  title: string;
  value: string | number;
  suffix?: string;
  icon: ReactNode;
  color: string;
  note: string;
  trend: string;
  variant: number;
}) {
  return (
    <div className="panel stat-card">
      <div className="stat-top">
        <span className="stat-title">{title}</span>
        <div className={cx('stat-icon', color)}>{icon}</div>
      </div>
      <div className="stat-value">
        {value}
        {suffix && <small>{suffix}</small>}
      </div>
      <div className="stat-bottom">
        <em>
          <span className="status-dot" />
          {trend}
        </em>
        <span>{note}</span>
      </div>
      <Sparkline color={['#25c8df', '#e47b8c', '#a294e7', '#59cca0'][variant]} variant={variant} />
    </div>
  );
}

export default function Overview({
  navigate,
  onScan,
}: {
  navigate: (page: Page, search?: string) => void;
  onScan: () => void;
}) {
  const { data } = useDemo();
  const [range, setRange] = useState<TrafficRange>('24h');
  const active = data.threats.filter((t) => t.status === 'active');
  const blockedRequests = data.threats
    .filter((t) => t.status === 'blocked')
    .reduce((sum, t) => sum + t.requests, 0);
  const protectedDevices = data.devices.filter((d) => !d.blocked).length;
  const healthy = data.devices.filter((d) => deviceHealth(d, data.threats) === 'healthy').length;
  const warning = data.devices.filter((d) => deviceHealth(d, data.threats) === 'warning').length;
  const atRisk = data.devices.filter((d) => deviceHealth(d, data.threats) === 'at risk').length;
  const blocked = data.devices.filter((d) => d.blocked).length;
  const health = Math.round((healthy / Math.max(1, data.devices.length)) * 100);
  const traffic = trafficByRange(range);
  const downloadAvg = (traffic.reduce((s, p) => s + p.download, 0) / traffic.length).toFixed(1);
  const uploadAvg = (traffic.reduce((s, p) => s + p.upload, 0) / traffic.length).toFixed(1);
  const severities = (['critical', 'high', 'medium', 'low'] as const).map((name) => ({
    name,
    value: active.filter((t) => t.severity === name).length,
  }));
  const services = [
    { name: 'Firewall protection', enabled: data.preferences.firewall, icon: Shield },
    { name: 'Intrusion detection', enabled: data.preferences.intrusionDetection, icon: Radar },
    { name: 'Automatic scan preference', enabled: data.preferences.autoScan, icon: Activity },
  ];
  const enabled = services.filter((s) => s.enabled).length;
  return (
    <>
      <PageHeader
        title="Security overview"
        description="Your network at a glance. Everything you need to stay one step ahead."
        actions={
          <>
            <span className="updated-label flex items-center gap-1.5 text-[10px] text-slate-500">
              <Clock3 size={12} /> Sample data
            </span>
            <Button variant="primary" onClick={onScan}>
              <Radar size={14} /> Run security scan
            </Button>
          </>
        }
      />
      <div className="stats-grid">
        <StatCard
          title="Protected devices"
          value={protectedDevices}
          icon={<Laptop size={16} />}
          color=""
          trend={`${data.devices.length} total`}
          note="in your network"
          variant={0}
        />
        <StatCard
          title="Active threats"
          value={active.length.toString().padStart(2, '0')}
          icon={<ShieldAlert size={16} />}
          color="red"
          trend={`${active.filter((t) => t.severity === 'critical').length} critical`}
          note="require attention"
          variant={1}
        />
        <StatCard
          title="Blocked requests"
          value={formatNumber(blockedRequests)}
          icon={<ShieldX size={16} />}
          color="violet"
          trend={`${data.threats.filter((t) => t.status === 'blocked').length} threats`}
          note="blocked in demo"
          variant={2}
        />
        <StatCard
          title="Network health"
          value={health}
          suffix="%"
          icon={<Activity size={16} />}
          color="green"
          trend={`${healthy} healthy`}
          note={`of ${data.devices.length} devices`}
          variant={3}
        />
      </div>
      <div className="overview-primary">
        <Panel
          title="Network traffic"
          description="A little visibility. A lot more peace of mind."
          actions={
            <div className="segmented" aria-label="Traffic time range">
              {(['1h', '24h', '7d', '30d'] as const).map((r) => (
                <button
                  key={r}
                  className={range === r ? 'selected' : ''}
                  aria-pressed={range === r}
                  onClick={() => setRange(r)}
                >
                  {r}
                </button>
              ))}
            </div>
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pr-5">
            <div className="traffic-summary">
              <div>
                <span className="flex items-center gap-1">
                  <ArrowDownLeft size={11} className="text-cyan-400" /> Download
                </span>
                <strong>
                  {downloadAvg}
                  <small>Mbps avg.</small>
                </strong>
              </div>
              <div>
                <span className="flex items-center gap-1">
                  <ArrowUpRight size={11} className="text-violet-400" /> Upload
                </span>
                <strong>
                  {uploadAvg}
                  <small>Mbps avg.</small>
                </strong>
              </div>
            </div>
            <div className="chart-legend mb-3 pl-5">
              <span className="legend-item">
                <i />
                Download
              </span>
              <span className="legend-item upload">
                <i />
                Upload
              </span>
            </div>
          </div>
          <div
            className="chart-container"
            role="img"
            aria-label={`Simulated network traffic over ${range}. Average download ${downloadAvg} Mbps and upload ${uploadAvg} Mbps.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={traffic} margin={{ top: 10, right: 6, left: -17, bottom: 0 }}>
                <defs>
                  <linearGradient id="downloadFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#25c8df" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#25c8df" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="uploadFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8077da" stopOpacity={0.13} />
                    <stop offset="100%" stopColor="#8077da" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#283342" strokeDasharray="3 5" />
                <XAxis
                  dataKey="time"
                  axisLine={false}
                  tickLine={false}
                  minTickGap={40}
                  tick={{ fill: '#65758b', fontSize: 9 }}
                  dy={8}
                />
                <YAxis
                  tick={{ fill: '#65758b', fontSize: 9 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}`}
                  width={58}
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                />
                <Tooltip
                  contentStyle={{
                    background: '#172231',
                    border: '1px solid #304155',
                    borderRadius: 7,
                    fontSize: 11,
                  }}
                  labelStyle={{ color: '#b9c6d7', marginBottom: 6 }}
                  formatter={(value: number, name: string) => [
                    `${value} Mbps`,
                    name === 'download' ? 'Download' : 'Upload',
                  ]}
                />
                <Area
                  isAnimationActive={!data.preferences.reducedMotion}
                  type="monotone"
                  dataKey="download"
                  stroke="#25c8df"
                  strokeWidth={2}
                  fill="url(#downloadFill)"
                  animationDuration={600}
                />
                <Area
                  isAnimationActive={!data.preferences.reducedMotion}
                  type="monotone"
                  dataKey="upload"
                  stroke="#8279de"
                  strokeWidth={1.8}
                  fill="url(#uploadFill)"
                  animationDuration={600}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-footer">
            <span className="status-dot" />
            Simulated traffic <span className="mx-1 text-slate-600">·</span> All times in your local
            timezone{' '}
            <button
              className="ml-auto flex items-center gap-1 text-slate-400 hover:text-cyan-400"
              onClick={() => navigate('network')}
            >
              View network <ArrowRight size={11} />
            </button>
          </div>
        </Panel>
        <Panel
          className="protection-panel"
          title="Protection status"
          actions={
            <Badge tone={enabled === 3 ? 'green' : 'amber'} dot>
              {enabled === 3 ? 'Active' : 'Review'}
            </Badge>
          }
        >
          <div className="protection-visual">
            <div className="orbit">
              <span className="orbit-dot" />
            </div>
            <ShieldCheck size={57} strokeWidth={1.25} className="shield-large" />
          </div>
          <div className="protection-copy">
            <h3>
              {enabled === 3 ? 'A safer space to connect.' : 'Your protection, your control.'}
            </h3>
            <p>{enabled} of 3 demo security preferences enabled</p>
          </div>
          <div className="protection-services">
            {services.map((s) => (
              <div key={s.name}>
                <span>
                  <s.icon size={12} />
                  {s.name}
                </span>
                <b className={!s.enabled ? 'off' : ''}>
                  {s.enabled ? <Check size={11} /> : <TriangleAlert size={10} />}{' '}
                  {s.enabled ? 'Enabled' : 'Off'}
                </b>
              </div>
            ))}
          </div>
          <div className="protection-bottom">
            <span className="flex items-center gap-1.5">
              <LockKeyhole size={11} />
              Demo protection only
            </span>
            <button className="text-cyan-400 hover:underline" onClick={() => navigate('settings')}>
              Manage <ChevronRight size={10} className="inline" />
            </button>
          </div>
        </Panel>
      </div>
      <div className="overview-secondary">
        <Panel
          className="severity-panel"
          title="Threat breakdown"
          description="Active threats by severity"
          actions={<ShieldAlert size={15} className="text-slate-500" />}
        >
          <div
            className="severity-chart"
            role="img"
            aria-label={severities.map((s) => `${s.value} ${s.name}`).join(', ')}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  isAnimationActive={!data.preferences.reducedMotion}
                  data={active.length ? severities : [{ name: 'No threats', value: 1 }]}
                  dataKey="value"
                  innerRadius="75%"
                  outerRadius="95%"
                  paddingAngle={active.length ? 5 : 0}
                  cornerRadius={3}
                  stroke="none"
                  startAngle={90}
                  endAngle={-270}
                >
                  {active.length ? (
                    severities.map((s) => <Cell key={s.name} fill={severityColors[s.name]} />)
                  ) : (
                    <Cell fill="#335749" />
                  )}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="severity-center">
              <strong>{active.length.toString().padStart(2, '0')}</strong>
              <span>Active threats</span>
            </div>
          </div>
          <div className="severity-legend">
            {severities.map((s) => (
              <div key={s.name}>
                <i style={{ background: severityColors[s.name] }} />
                <span className="capitalize">{s.name}</span>
                <b>{s.value.toString().padStart(2, '0')}</b>
              </div>
            ))}
          </div>
        </Panel>
        <Panel
          className="recent-events"
          title="Recent security events"
          description="The latest activity across your network"
          actions={
            <button
              className="flex items-center gap-1 text-[10px] text-cyan-400 hover:underline"
              onClick={() => navigate('threats')}
            >
              View all <ArrowRight size={12} />
            </button>
          }
        >
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th className="source-column">Time</th>
                  <th>
                    <span className="sr-only">Details</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.threats.slice(0, 5).map((t) => (
                  <tr key={t.id}>
                    <td>
                      <div className="event-name">
                        <div className={`event-icon ${t.severity}`}>
                          <ShieldAlert size={13} />
                        </div>
                        <div>
                          <strong>{t.name}</strong>
                          <small>{data.devices.find((d) => d.id === t.deviceId)?.name}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge
                        tone={
                          t.severity === 'critical'
                            ? 'red'
                            : t.severity === 'high' || t.severity === 'medium'
                              ? 'amber'
                              : 'cyan'
                        }
                      >
                        {t.severity}
                      </Badge>
                    </td>
                    <td>
                      <Badge
                        tone={
                          t.status === 'active' ? 'red' : t.status === 'blocked' ? 'green' : 'slate'
                        }
                        dot
                      >
                        {t.status}
                      </Badge>
                    </td>
                    <td className="source-column !text-[9px] !text-slate-500">
                      {relativeTime(t.timestamp)}
                    </td>
                    <td>
                      <button
                        className="icon-button !h-6 !w-6"
                        aria-label={`View ${t.name}`}
                        onClick={() => navigate('threats', t.id)}
                      >
                        <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
      <Panel
        title="Device health"
        description="Every endpoint. One clear picture."
        actions={
          <button
            className="flex items-center gap-1 text-[10px] text-cyan-400 hover:underline"
            onClick={() => navigate('devices')}
          >
            Manage devices <ArrowRight size={12} />
          </button>
        }
      >
        <div className="device-health-content">
          <div className="health-score">
            <div className="health-score-icon">
              <Laptop size={25} strokeWidth={1.5} />
            </div>
            <div>
              <strong>{data.devices.length} connected devices</strong>
              <p>{protectedDevices} protected by your demo security policies</p>
            </div>
          </div>
          <div className="health-breakdown">
            <div
              className="health-bar"
              aria-label={`${healthy} healthy, ${warning} warnings, ${atRisk} at risk, ${blocked} blocked`}
            >
              {[
                { n: healthy, c: '#5dcc9f' },
                { n: warning, c: '#deb164' },
                { n: atRisk, c: '#ed7c89' },
                { n: blocked, c: '#55657e' },
              ].map((s, i) => (
                <span
                  key={i}
                  style={{ width: `${(s.n / data.devices.length) * 100}%`, background: s.c }}
                />
              ))}
            </div>
            <div className="health-labels">
              {[
                { n: healthy, l: 'Healthy', c: '#5dcc9f' },
                { n: warning, l: 'Warning', c: '#deb164' },
                { n: atRisk, l: 'At risk', c: '#ed7c89' },
                { n: blocked, l: 'Blocked', c: '#6c7d97' },
              ].map((s) => (
                <span key={s.l}>
                  <i style={{ background: s.c }} />
                  {s.l}
                  <b>{s.n}</b>
                </span>
              ))}
            </div>
          </div>
        </div>
      </Panel>
    </>
  );
}
