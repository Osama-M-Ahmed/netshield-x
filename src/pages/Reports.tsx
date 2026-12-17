import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  FileBarChart2,
  FileSpreadsheet,
  FileText,
  HardDrive,
  Loader2,
  Network,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge, Button, EmptyState, PageHeader, Panel, Select } from '../components/ui';
import { deviceHealth, downloadCSV, formatDate, formatNumber } from '../lib/utils';
import { useDemo } from '../store/DemoContext';

type ReportKind = 'security' | 'threats' | 'network' | 'devices';
const reportTypes = [
  {
    id: 'security' as const,
    title: 'Security overview',
    description: 'Your security posture, in one place.',
    icon: ShieldCheck,
    color: 'cyan',
    label: 'Overview',
  },
  {
    id: 'threats' as const,
    title: 'Threat activity',
    description: 'Detections, sources, and resolutions.',
    icon: ShieldAlert,
    color: 'amber',
    label: 'Threats',
  },
  {
    id: 'network' as const,
    title: 'Network activity',
    description: 'Connection and bandwidth insights.',
    icon: Network,
    color: 'violet',
    label: 'Network',
  },
  {
    id: 'devices' as const,
    title: 'Device inventory',
    description: 'Connected devices and their health.',
    icon: HardDrive,
    color: 'green',
    label: 'Devices',
  },
];
const dateInput = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export default function Reports() {
  const { data, notify } = useDemo();
  const [report, setReport] = useState<ReportKind>('security');
  const [range, setRange] = useState('7d');
  const [start, setStart] = useState(dateInput(new Date(Date.now() - 7 * 86400000)));
  const [end, setEnd] = useState(dateInput(new Date()));
  const [downloading, setDownloading] = useState(false);
  const [lastExport, setLastExport] = useState<string | null>(null);
  const dateRange = useMemo(() => {
    if (range === 'custom')
      return {
        from: new Date(`${start}T00:00:00`).getTime(),
        to: new Date(`${end}T23:59:59.999`).getTime(),
      };
    return {
      from: Date.now() - Number.parseInt(range) * (range === '24h' ? 3600000 : 86400000),
      to: Date.now(),
    };
  }, [range, start, end]);
  const invalidRange =
    !Number.isFinite(dateRange.from) ||
    !Number.isFinite(dateRange.to) ||
    dateRange.from > dateRange.to;
  const inRange = (timestamp: string) =>
    !invalidRange &&
    new Date(timestamp).getTime() >= dateRange.from &&
    new Date(timestamp).getTime() <= dateRange.to;
  const threats = data.threats.filter((threat) => inRange(threat.timestamp));
  const blockedDeviceIds = new Set(
    data.devices.filter((device) => device.blocked).map((device) => device.id),
  );
  const connections = data.connections
    .filter((connection) => inRange(connection.timestamp))
    .map((connection) => ({
      ...connection,
      blocked: connection.blocked || blockedDeviceIds.has(connection.deviceId),
    }));
  const devices = data.devices.filter((device) => inRange(device.lastSeen));
  const activeThreats = threats.filter((threat) => threat.status === 'active');
  const blocked = threats.filter((threat) => threat.status === 'blocked');
  const selected = reportTypes.find((item) => item.id === report)!;
  const period = invalidRange
    ? 'Invalid date range'
    : `${new Date(dateRange.from).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} — ${new Date(dateRange.to).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  const getRows = (): (string | number | boolean)[][] => {
    if (report === 'threats')
      return [
        ['Threat ID', 'Threat', 'Severity', 'Source', 'Device', 'Timestamp', 'Status', 'Requests'],
        ...threats.map((threat) => [
          threat.id,
          threat.name,
          threat.severity,
          threat.source,
          data.devices.find((device) => device.id === threat.deviceId)?.name ?? threat.deviceId,
          threat.timestamp,
          threat.status,
          threat.requests,
        ]),
      ];
    if (report === 'network')
      return [
        [
          'Connection ID',
          'Source',
          'Destination',
          'Protocol',
          'Bandwidth (Mbps)',
          'Device',
          'Timestamp',
          'Blocked',
        ],
        ...connections.map((connection) => [
          connection.id,
          connection.source,
          connection.destination,
          connection.protocol,
          connection.bandwidth,
          data.devices.find((device) => device.id === connection.deviceId)?.name ??
            connection.deviceId,
          connection.timestamp,
          connection.blocked,
        ]),
      ];
    if (report === 'devices')
      return [
        [
          'Device ID',
          'Name',
          'IP address',
          'Operating system',
          'Last seen',
          'Security status',
          'Blocked',
        ],
        ...devices.map((device) => [
          device.id,
          device.name,
          device.ip,
          device.os,
          device.lastSeen,
          deviceHealth(device, data.threats),
          device.blocked,
        ]),
      ];
    return [
      ['Metric', 'Value', 'Period start', 'Period end'],
      ...[
        ['Devices seen', devices.length],
        [
          'Healthy devices seen',
          devices.filter((device) => deviceHealth(device, data.threats) === 'healthy').length,
        ],
        ['Total detections', threats.length],
        ['Active threats', activeThreats.length],
        ['Blocked threats', blocked.length],
        ['Resolved threats', threats.filter((threat) => threat.status === 'resolved').length],
        ['Blocked requests', blocked.reduce((total, threat) => total + threat.requests, 0)],
        ['Connections', connections.length],
        ['Blocked connections', connections.filter((connection) => connection.blocked).length],
        [
          'Total connection bandwidth (Mbps)',
          Number(
            connections
              .filter((connection) => !connection.blocked)
              .reduce((total, connection) => total + connection.bandwidth, 0)
              .toFixed(1),
          ),
        ],
      ].map((row) => [
        row[0],
        row[1],
        new Date(dateRange.from).toISOString(),
        new Date(dateRange.to).toISOString(),
      ]),
    ];
  };
  const rows = invalidRange ? [] : getRows();
  const rowCount = Math.max(0, rows.length - 1);

  const exportReport = async () => {
    if (invalidRange || rowCount === 0 || downloading) return;
    setDownloading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 550));
      downloadCSV(
        `netshield-${report}-${dateInput(new Date(dateRange.from))}-to-${dateInput(new Date(dateRange.to))}.csv`,
        rows,
      );
      setLastExport(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
      notify(`${selected.title} exported as CSV.`, 'success');
    } catch {
      notify('The report could not be downloaded. Please try again.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security reports"
        description="Turn your network activity into actionable insight."
        actions={
          <Badge tone="cyan">
            <FileSpreadsheet size={12} /> CSV exports
          </Badge>
        }
      />

      <div
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        role="group"
        aria-label="Report type"
      >
        {reportTypes.map((item) => (
          <button
            key={item.id}
            onClick={() => setReport(item.id)}
            aria-pressed={report === item.id}
            className={`relative rounded-xl border p-5 text-left transition-all ${report === item.id ? 'border-cyan-400/60 bg-cyan-400/[0.06] shadow-[0_0_22px_#25c8df05]' : 'border-[#243041] bg-[#121a25] hover:border-slate-500'}`}
          >
            <div className="mb-5 flex items-start justify-between">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl border ${item.color === 'cyan' ? 'border-cyan-400/15 bg-cyan-400/10 text-cyan-400' : item.color === 'amber' ? 'border-amber-400/15 bg-amber-400/10 text-amber-400' : item.color === 'violet' ? 'border-violet-400/15 bg-violet-400/10 text-violet-400' : 'border-emerald-400/15 bg-emerald-400/10 text-emerald-400'}`}
              >
                <item.icon size={20} />
              </span>
              {report === item.id ? (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-400 text-[#0b1018]">
                  <Check size={12} strokeWidth={3} />
                </span>
              ) : (
                <ChevronRight size={16} className="text-slate-600" />
              )}
            </div>
            <h2 className="mb-1.5 text-sm font-semibold text-slate-200">{item.title}</h2>
            <p className="text-xs leading-relaxed text-slate-500">{item.description}</p>
          </button>
        ))}
      </div>

      <Panel title="Build your report" description="Choose a date range to explore your demo data.">
        <div className="flex flex-col gap-5 p-5 pt-0 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label htmlFor="report-range" className="field-label mb-2 block">
                Reporting period
              </label>
              <Select
                id="report-range"
                value={range}
                onChange={(event) => setRange(event.target.value)}
              >
                <option value="24h">Last 24 hours</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="custom">Custom date range</option>
              </Select>
            </div>
            {range === 'custom' && (
              <>
                <div>
                  <label htmlFor="report-start" className="field-label mb-2 block">
                    Start date
                  </label>
                  <input
                    type="date"
                    id="report-start"
                    value={start}
                    onChange={(event) => setStart(event.target.value)}
                    className="input w-full [color-scheme:dark]"
                  />
                </div>
                <div>
                  <label htmlFor="report-end" className="field-label mb-2 block">
                    End date
                  </label>
                  <input
                    type="date"
                    id="report-end"
                    value={end}
                    onChange={(event) => setEnd(event.target.value)}
                    className="input w-full [color-scheme:dark]"
                  />
                </div>
              </>
            )}
          </div>
          <Button
            variant="primary"
            onClick={exportReport}
            disabled={invalidRange || rowCount === 0 || downloading}
          >
            {downloading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <ArrowDownToLine size={16} />
            )}
            {downloading ? 'Generating report…' : 'Download CSV'}
          </Button>
        </div>
        {invalidRange && (
          <p role="alert" className="px-5 pb-5 text-xs text-red-400">
            Choose valid dates with the start date on or before the end date.
          </p>
        )}
      </Panel>

      <Panel
        title="Report preview"
        description={selected.title}
        actions={
          <Badge tone="slate">
            <CalendarDays size={12} />
            {period}
          </Badge>
        }
      >
        {!invalidRange && rowCount > 0 ? (
          <>
            <div className="mx-5 mb-5 grid grid-cols-2 divide-x divide-slate-700/50 rounded-xl border border-slate-700/50 bg-[#0e1620] md:grid-cols-4">
              {[
                { label: 'Devices seen', value: devices.length, color: 'text-slate-100' },
                { label: 'Threats detected', value: threats.length, color: 'text-slate-100' },
                {
                  label: 'Active threats',
                  value: activeThreats.length,
                  color: activeThreats.length ? 'text-amber-400' : 'text-emerald-400',
                },
                {
                  label: 'Blocked requests',
                  value: blocked.reduce((sum, threat) => sum + threat.requests, 0),
                  color: 'text-cyan-400',
                },
              ].map((item) => (
                <div key={item.label} className="p-4 md:px-5">
                  <p className="mb-2 text-[11px] text-slate-500">{item.label}</p>
                  <p className={`text-2xl font-semibold tracking-tight ${item.color}`}>
                    {formatNumber(item.value)}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between px-5 pb-3">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <FileText size={14} />
                <span>
                  {rowCount} {report === 'security' ? 'metrics' : 'records'} in this report
                </span>
              </div>
              <span className="text-[11px] text-slate-500">
                Previewing first {Math.min(rowCount, 8)}
              </span>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    {rows[0].map((heading, index) => (
                      <th key={index}>{String(heading)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(1, 9).map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((value, columnIndex) => (
                        <td
                          key={columnIndex}
                          className={columnIndex === 0 ? 'font-medium text-slate-300' : ''}
                        >
                          {typeof value === 'boolean' ? (
                            <Badge tone={value ? 'red' : 'green'}>{value ? 'Yes' : 'No'}</Badge>
                          ) : typeof value === 'string' && /^\d{4}-\d\d-\d\dT/.test(value) ? (
                            <span className="whitespace-nowrap text-xs">{formatDate(value)}</span>
                          ) : typeof value === 'string' &&
                            [
                              'critical',
                              'high',
                              'medium',
                              'low',
                              'blocked',
                              'active',
                              'resolved',
                              'healthy',
                              'warning',
                              'at risk',
                            ].includes(value) ? (
                            <Badge
                              tone={
                                ['critical', 'high', 'at risk'].includes(value)
                                  ? 'red'
                                  : ['medium', 'active', 'warning'].includes(value)
                                    ? 'amber'
                                    : ['resolved', 'healthy', 'low'].includes(value)
                                      ? 'green'
                                      : 'slate'
                              }
                            >
                              {value}
                            </Badge>
                          ) : (
                            <span className="whitespace-nowrap text-xs">{String(value)}</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/40 px-5 py-4">
              <p className="flex items-center gap-2 text-[11px] text-slate-500">
                <ShieldCheck size={14} />
                Generated from your current demo data
              </p>
              {lastExport && (
                <p className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                  <CheckCircle2 size={13} />
                  Last exported at {lastExport}
                </p>
              )}
            </div>
          </>
        ) : (
          <EmptyState
            icon={FileBarChart2}
            title={invalidRange ? 'Check your date range' : 'No activity in this period'}
            description={
              invalidRange
                ? 'Enter a valid start and end date to preview this report.'
                : 'Choose a wider date range or another report to see your data.'
            }
            action={
              <Button variant="secondary" onClick={() => setRange('30d')}>
                Use last 30 days
                <ArrowRight size={14} />
              </Button>
            }
          />
        )}
      </Panel>
      <div className="flex items-start gap-3 rounded-xl border border-cyan-400/10 bg-cyan-400/[0.035] p-4">
        <Activity size={17} className="mt-0.5 shrink-0 text-cyan-400" />
        <div>
          <p className="mb-1 text-xs font-medium text-slate-300">Your data, ready to explore</p>
          <p className="text-xs leading-relaxed text-slate-500">
            Reports reflect changes you make across NetShield X. Resolve a threat or block a
            connection, then export an updated snapshot. All activity in this workspace is
            simulated.
          </p>
        </div>
      </div>
    </div>
  );
}
