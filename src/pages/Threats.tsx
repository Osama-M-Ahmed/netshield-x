import {
  Activity,
  ArrowDown,
  ArrowDownUp,
  ArrowUp,
  Ban,
  Check,
  CheckCheck,
  ChevronRight,
  Copy,
  Download,
  Filter,
  Globe,
  ShieldAlert,
  ShieldCheck,
  Siren,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Badge,
  Button,
  DeviceIcon,
  Drawer,
  EmptyState,
  PageHeader,
  Pagination,
  Panel,
  SearchInput,
  Select,
} from '../components/ui';
import { cx, downloadCSV, formatDate, formatNumber, relativeTime } from '../lib/utils';
import { useDemo } from '../store/DemoContext';
import type { Severity, ThreatStatus } from '../types';

const severityTone = { critical: 'red', high: 'amber', medium: 'cyan', low: 'slate' } as const;
const statusTone = { active: 'red', blocked: 'cyan', resolved: 'green' } as const;
const severityRank = { critical: 4, high: 3, medium: 2, low: 1 };
type SortKey = 'name' | 'severity' | 'source' | 'deviceId' | 'timestamp' | 'status';
const pageSize = 8;

export default function Threats() {
  const { data, resolveThreat, blockSource, notify } = useDemo();
  const [search, setSearch] = useState(
    () => new URLSearchParams(location.hash.split('?')[1] || '').get('search') || '',
  );
  const [severity, setSeverity] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState<{ key: SortKey; direction: 'asc' | 'desc' }>({
    key: 'timestamp',
    direction: 'desc',
  });
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = data.threats.find((t) => t.id === selectedId);
  const selectedDevice = data.devices.find((d) => d.id === selected?.deviceId);
  const deviceName = (id: string) =>
    data.devices.find((d) => d.id === id)?.name ?? 'Unknown device';
  const active = data.threats.filter((t) => t.status === 'active');
  const filtered = useMemo(
    () =>
      data.threats
        .filter((t) => {
          const device = data.devices.find((d) => d.id === t.deviceId);
          const matchesSearch = `${t.name} ${t.source} ${t.id} ${t.category} ${device?.name ?? ''}`
            .toLowerCase()
            .includes(search.toLowerCase().trim());
          return (
            matchesSearch &&
            (severity === 'all' || t.severity === severity) &&
            (status === 'all' || t.status === status)
          );
        })
        .sort((a, b) => {
          const aValue =
            sort.key === 'severity'
              ? severityRank[a.severity]
              : sort.key === 'deviceId'
                ? (data.devices.find((d) => d.id === a.deviceId)?.name ?? '')
                : a[sort.key];
          const bValue =
            sort.key === 'severity'
              ? severityRank[b.severity]
              : sort.key === 'deviceId'
                ? (data.devices.find((d) => d.id === b.deviceId)?.name ?? '')
                : b[sort.key];
          const comparison =
            typeof aValue === 'number' && typeof bValue === 'number'
              ? aValue - bValue
              : String(aValue).localeCompare(String(bValue));
          return sort.direction === 'asc' ? comparison : -comparison;
        }),
    [data.threats, data.devices, search, severity, status, sort],
  );
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pages);
  const rows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function changeSort(key: SortKey) {
    setSort((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc',
    }));
    setPage(1);
  }
  function clearFilters() {
    setSearch('');
    setSeverity('all');
    setStatus('all');
    setPage(1);
  }
  function exportThreats() {
    downloadCSV('netshield-threats.csv', [
      [
        'ID',
        'Threat',
        'Category',
        'Severity',
        'Source',
        'Device',
        'Timestamp',
        'Status',
        'Requests',
      ],
      ...filtered.map((t) => [
        t.id,
        t.name,
        t.category,
        t.severity,
        t.source,
        deviceName(t.deviceId),
        t.timestamp,
        t.status,
        t.requests,
      ]),
    ]);
    notify(`Exported ${filtered.length} security events.`, 'success');
  }
  async function copySource(source: string) {
    try {
      await navigator.clipboard.writeText(source);
      notify('Source address copied.', 'success');
    } catch {
      notify('Clipboard unavailable. Select and copy the source address.', 'error');
    }
  }
  function SortHeading({ column, children }: { column: SortKey; children: React.ReactNode }) {
    const Icon =
      sort.key === column ? (sort.direction === 'asc' ? ArrowUp : ArrowDown) : ArrowDownUp;
    return (
      <th
        scope="col"
        aria-sort={
          sort.key === column ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'
        }
      >
        <button
          type="button"
          className="inline-flex items-center gap-2 hover:text-slate-200"
          onClick={() => changeSort(column)}
        >
          {children}
          <Icon size={12} className={sort.key === column ? 'text-cyan-400' : 'opacity-40'} />
        </button>
      </th>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="SECURITY CENTER"
        title="Threat management"
        description="Investigate, prioritize, and respond to suspicious activity."
        actions={
          <Button onClick={exportThreats}>
            <Download size={15} /> Export events
          </Button>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-5">
        {[
          {
            label: 'Active threats',
            value: active.length,
            note: 'Awaiting investigation',
            icon: ShieldAlert,
            color: 'text-red-400',
            bg: 'bg-red-400/10',
          },
          {
            label: 'Critical priority',
            value: active.filter((t) => t.severity === 'critical').length,
            note: 'Needs your attention',
            icon: Siren,
            color: 'text-amber-400',
            bg: 'bg-amber-400/10',
          },
          {
            label: 'Blocked threats',
            value: data.threats.filter((t) => t.status === 'blocked').length,
            note: 'Contained in demo',
            icon: Ban,
            color: 'text-cyan-400',
            bg: 'bg-cyan-400/10',
          },
          {
            label: 'Resolved events',
            value: data.threats.filter((t) => t.status === 'resolved').length,
            note: 'Reviewed and closed',
            icon: ShieldCheck,
            color: 'text-emerald-400',
            bg: 'bg-emerald-400/10',
          },
        ].map((item) => (
          <div key={item.label} className="panel p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <span className="text-[12px] text-slate-400 sm:text-[13px]">{item.label}</span>
              <span className={cx('rounded-lg p-2', item.bg, item.color)}>
                <item.icon size={17} />
              </span>
            </div>
            <div className="text-[28px] font-semibold leading-none tracking-tight text-slate-100">
              {item.value.toString().padStart(2, '0')}
            </div>
            <p className="mb-0 mt-3 text-[11px] text-slate-500">{item.note}</p>
          </div>
        ))}
      </div>

      <Panel
        title="Security events"
        description="A complete view of threats detected across your network."
        actions={<Badge tone="slate">{data.threats.length} total events</Badge>}
      >
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-700/40 px-5 py-4">
          <div className="min-w-[180px] flex-1 sm:max-w-[300px]">
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Search threats, sources, devices..."
            />
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <Filter size={15} />
            <Select
              label="Filter by severity"
              value={severity}
              onChange={(e) => {
                setSeverity(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All severities</option>
              {(['critical', 'high', 'medium', 'low'] as Severity[]).map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </Select>
          </div>
          <Select
            label="Filter by status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All statuses</option>
            {(['active', 'blocked', 'resolved'] as ThreatStatus[]).map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </Select>
          {(search || severity !== 'all' || status !== 'all') && (
            <Button variant="ghost" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
        {rows.length ? (
          <div className="table-wrap">
            <table className="data-table min-w-[900px]">
              <caption className="sr-only">
                Security events. Select a column heading to sort, or a threat name to investigate.
              </caption>
              <thead>
                <tr>
                  <SortHeading column="name">Threat / event</SortHeading>
                  <SortHeading column="severity">Severity</SortHeading>
                  <SortHeading column="source">Source</SortHeading>
                  <SortHeading column="deviceId">Device</SortHeading>
                  <SortHeading column="timestamp">Detected</SortHeading>
                  <SortHeading column="status">Status</SortHeading>
                  <th scope="col">
                    <span className="sr-only">Details</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <button
                        type="button"
                        onClick={() => setSelectedId(t.id)}
                        className="group flex items-center gap-3 text-left"
                      >
                        <span
                          className={cx(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                            t.severity === 'critical'
                              ? 'bg-red-400/10 text-red-400'
                              : t.severity === 'high'
                                ? 'bg-amber-400/10 text-amber-400'
                                : 'bg-slate-700/30 text-slate-400',
                          )}
                        >
                          <ShieldAlert size={17} />
                        </span>
                        <span>
                          <span className="block text-[12px] font-medium text-slate-200 group-hover:text-cyan-400">
                            {t.name}
                          </span>
                          <span className="mt-1 block text-[10px] text-slate-500">
                            {t.category} <span className="px-1">·</span> {t.id}
                          </span>
                        </span>
                      </button>
                    </td>
                    <td>
                      <Badge tone={severityTone[t.severity]} dot>
                        <span className="capitalize">{t.severity}</span>
                      </Badge>
                    </td>
                    <td>
                      <span className="font-mono text-[11px] text-slate-400">{t.source}</span>
                    </td>
                    <td>
                      <span className="text-[12px] text-slate-300">{deviceName(t.deviceId)}</span>
                    </td>
                    <td>
                      <span
                        className="block whitespace-nowrap text-[11px] text-slate-400"
                        title={formatDate(t.timestamp)}
                      >
                        {relativeTime(t.timestamp)}
                      </span>
                    </td>
                    <td>
                      <Badge tone={statusTone[t.status]} dot>
                        <span className="capitalize">{t.status}</span>
                      </Badge>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="icon-button"
                        aria-label={`View ${t.name} details`}
                        onClick={() => setSelectedId(t.id)}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={ShieldCheck}
            title="No matching security events"
            description="Try a different search or clear your filters to see all activity."
            action={<Button onClick={clearFilters}>Clear filters</Button>}
          />
        )}
        <Pagination
          page={currentPage}
          pages={pages}
          onChange={setPage}
          total={filtered.length}
          pageSize={pageSize}
        />
      </Panel>
      <p className="mt-4 flex items-center gap-2 text-[11px] text-slate-500">
        <ShieldCheck size={13} /> All security events and response actions are simulated in demo
        mode.
      </p>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title="Threat investigation"
        description={selected?.id}
      >
        {selected && (
          <div className="space-y-6">
            <div>
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-400/15 bg-red-400/10 text-red-400">
                <ShieldAlert size={27} />
              </div>
              <h3 className="mb-3 text-xl font-semibold text-slate-100">{selected.name}</h3>
              <div className="flex flex-wrap gap-2">
                <Badge tone={severityTone[selected.severity]} dot>
                  <span className="capitalize">{selected.severity} severity</span>
                </Badge>
                <Badge tone={statusTone[selected.status]} dot>
                  <span className="capitalize">{selected.status}</span>
                </Badge>
              </div>
            </div>
            <p className="text-[13px] leading-7 text-slate-400">{selected.description}</p>
            <div className="rounded-xl border border-slate-700/50 bg-slate-950/20 p-4">
              <h4 className="mb-4 text-[11px] font-medium uppercase tracking-[.12em] text-slate-500">
                Event details
              </h4>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-5 text-[12px]">
                <div>
                  <dt className="mb-2 text-slate-500">Source address</dt>
                  <dd className="flex items-center gap-2 font-mono text-slate-200">
                    {selected.source}
                    <button
                      className="rounded p-1 text-slate-500 hover:text-cyan-400"
                      type="button"
                      aria-label="Copy source address"
                      onClick={() => copySource(selected.source)}
                    >
                      <Copy size={12} />
                    </button>
                  </dd>
                </div>
                <div>
                  <dt className="mb-2 text-slate-500">Category</dt>
                  <dd className="text-slate-200">{selected.category}</dd>
                </div>
                <div>
                  <dt className="mb-2 text-slate-500">First detected</dt>
                  <dd className="text-slate-200">{formatDate(selected.timestamp)}</dd>
                </div>
                <div>
                  <dt className="mb-2 text-slate-500">Requests detected</dt>
                  <dd className="text-slate-200">{formatNumber(selected.requests)}</dd>
                </div>
              </dl>
            </div>
            {selectedDevice && (
              <div>
                <h4 className="mb-3 text-[11px] font-medium uppercase tracking-[.12em] text-slate-500">
                  Affected device
                </h4>
                <div className="flex items-center gap-3 rounded-xl border border-slate-700/50 p-4">
                  <div className="rounded-lg bg-slate-800 p-2.5 text-slate-400">
                    <DeviceIcon type={selectedDevice.type} size={20} />
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-slate-200">{selectedDevice.name}</p>
                    <p className="mt-1 font-mono text-[11px] text-slate-500">
                      {selectedDevice.ip} <span className="px-1">·</span> {selectedDevice.os}
                    </p>
                  </div>
                </div>
              </div>
            )}
            <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/5 p-4">
              <div className="mb-2 flex items-center gap-2 text-[12px] font-medium text-cyan-400">
                <Activity size={15} /> Simulated response
              </div>
              <p className="text-[12px] leading-6 text-slate-400">
                Actions update this demo workspace. Blocking a source contains related threats and
                connections. No real network rules are changed.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Button
                variant="primary"
                disabled={selected.status === 'resolved'}
                onClick={() => resolveThreat(selected.id)}
              >
                <CheckCheck size={16} />
                {selected.status === 'resolved' ? 'Threat resolved' : 'Mark as resolved'}
              </Button>
              <Button
                variant="danger"
                disabled={selected.status === 'blocked'}
                onClick={() => blockSource(selected.source)}
              >
                <Ban size={16} />
                {selected.status === 'blocked'
                  ? 'Source blocked in demo'
                  : 'Simulate blocking source'}
              </Button>
            </div>
            {selected.status === 'resolved' && (
              <p className="flex items-center gap-2 text-[12px] text-emerald-400">
                <Check size={15} /> This event has been reviewed and resolved.
              </p>
            )}
            {selected.status === 'blocked' && (
              <p className="flex items-center gap-2 text-[12px] text-cyan-400">
                <Globe size={15} /> Related traffic is blocked in this simulation.
              </p>
            )}
          </div>
        )}
      </Drawer>
    </>
  );
}
