import {
  Activity,
  Ban,
  Check,
  ChevronRight,
  Download,
  LayoutGrid,
  List,
  Network,
  Search,
  ShieldAlert,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Badge,
  Button,
  DeviceIcon,
  Drawer,
  EmptyState,
  PageHeader,
  Panel,
  SearchInput,
  Select,
} from '../components/ui';
import { cx, deviceHealth, downloadCSV, formatDate, relativeTime } from '../lib/utils';
import { useDemo } from '../store/DemoContext';
import type { Device } from '../types';

const healthTone = {
  healthy: 'green',
  warning: 'amber',
  'at risk': 'red',
  blocked: 'slate',
} as const;

export default function Devices() {
  const { data, toggleDevice, resolveThreat, notify } = useDemo();
  const [search, setSearch] = useState(
    () => new URLSearchParams(location.hash.split('?')[1] || '').get('search') || '',
  );
  const [status, setStatus] = useState('all');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = data.devices.find((d) => d.id === selectedId);
  const filtered = useMemo(
    () =>
      data.devices.filter(
        (d) =>
          `${d.name} ${d.ip} ${d.os} ${d.mac}`
            .toLowerCase()
            .includes(search.toLowerCase().trim()) &&
          (status === 'all' || deviceHealth(d, data.threats) === status),
      ),
    [data.devices, data.threats, search, status],
  );
  const healthyCount = data.devices.filter(
    (d) => deviceHealth(d, data.threats) === 'healthy',
  ).length;
  const blockedCount = data.devices.filter((d) => d.blocked).length;
  const attentionCount = data.devices.length - healthyCount - blockedCount;
  const selectedThreats = data.threats.filter(
    (t) => t.deviceId === selectedId && t.status === 'active',
  );
  const selectedConnections = data.connections.filter(
    (c) => c.deviceId === selectedId && !c.blocked && !selected?.blocked,
  );
  const clearFilters = () => {
    setSearch('');
    setStatus('all');
  };

  function exportDevices() {
    downloadCSV('netshield-devices.csv', [
      [
        'ID',
        'Device',
        'IP address',
        'Operating system',
        'Type',
        'Security status',
        'Last seen',
        'MAC address',
      ],
      ...filtered.map((d) => [
        d.id,
        d.name,
        d.ip,
        d.os,
        d.type,
        deviceHealth(d, data.threats),
        d.lastSeen,
        d.mac,
      ]),
    ]);
    notify(`Exported ${filtered.length} devices.`, 'success');
  }

  function DeviceCard({ device }: { device: Device }) {
    const health = deviceHealth(device, data.threats);
    const activeThreats = data.threats.filter(
      (t) => t.deviceId === device.id && t.status === 'active',
    ).length;
    return (
      <article className="panel overflow-hidden transition-colors hover:border-slate-600/60">
        <div className="p-5">
          <div className="mb-5 flex items-center justify-between">
            <div
              className={cx(
                'flex h-12 w-12 items-center justify-center rounded-xl border',
                device.blocked
                  ? 'border-slate-700/50 bg-slate-800/50 text-slate-500'
                  : 'border-cyan-400/10 bg-cyan-400/5 text-cyan-400',
              )}
            >
              <DeviceIcon type={device.type} size={23} />
            </div>
            <Badge tone={healthTone[health]} dot>
              <span className="capitalize">{health}</span>
            </Badge>
          </div>
          <button
            type="button"
            className="text-left text-[14px] font-semibold text-slate-100 transition-colors hover:text-cyan-400"
            onClick={() => setSelectedId(device.id)}
          >
            {device.name}
          </button>
          <p className="mt-1.5 text-[11px] text-slate-500">{device.os}</p>
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-700/40 pt-4">
            <span className="font-mono text-[11px] text-slate-400">{device.ip}</span>
            <span className="flex items-center gap-1.5 text-[10px] text-slate-500">
              <Wifi size={11} />
              {relativeTime(device.lastSeen)}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-slate-700/40 bg-slate-950/10 px-5 py-3">
          <span
            className={cx(
              'flex items-center gap-1.5 text-[10px]',
              device.blocked
                ? 'text-slate-500'
                : activeThreats
                  ? 'text-amber-400'
                  : 'text-emerald-400',
            )}
          >
            {device.blocked ? (
              <Ban size={12} />
            ) : activeThreats ? (
              <ShieldAlert size={12} />
            ) : (
              <ShieldCheck size={12} />
            )}
            {device.blocked
              ? 'Blocked in demo'
              : activeThreats
                ? `${activeThreats} active ${activeThreats === 1 ? 'threat' : 'threats'}`
                : 'No active threats'}
          </span>
          <button
            type="button"
            className="flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-cyan-400"
            onClick={() => setSelectedId(device.id)}
            aria-label={`View ${device.name} details`}
          >
            Details <ChevronRight size={13} />
          </button>
        </div>
      </article>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="ASSET INVENTORY"
        title="Connected devices"
        description="Know every device. Keep every connection protected."
        actions={
          <Button onClick={exportDevices}>
            <Download size={15} /> Export devices
          </Button>
        }
      />
      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-5">
        {[
          {
            label: 'Total devices',
            value: data.devices.length,
            icon: Network,
            color: 'text-cyan-400',
            bg: 'bg-cyan-400/10',
          },
          {
            label: 'Healthy devices',
            value: healthyCount,
            icon: ShieldCheck,
            color: 'text-emerald-400',
            bg: 'bg-emerald-400/10',
          },
          {
            label: 'Needs attention',
            value: attentionCount,
            icon: ShieldAlert,
            color: 'text-amber-400',
            bg: 'bg-amber-400/10',
          },
          {
            label: 'Blocked devices',
            value: blockedCount,
            icon: Ban,
            color: 'text-slate-400',
            bg: 'bg-slate-700/40',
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
          </div>
        ))}
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
          <div className="w-full sm:max-w-[310px]">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search by device, IP, or OS..."
            />
          </div>
          <Select
            label="Filter devices by security status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="healthy">Healthy</option>
            <option value="warning">Warning</option>
            <option value="at risk">At risk</option>
            <option value="blocked">Blocked</option>
          </Select>
          {(search || status !== 'all') && (
            <Button variant="ghost" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-slate-500">
            {filtered.length} {filtered.length === 1 ? 'device' : 'devices'}
          </span>
          <div
            className="flex rounded-lg border border-slate-700/50 bg-slate-900/30 p-1"
            role="group"
            aria-label="Device view"
          >
            <button
              type="button"
              className={cx(
                'rounded-md p-2 transition-colors',
                view === 'grid'
                  ? 'bg-slate-700/50 text-cyan-400'
                  : 'text-slate-500 hover:text-slate-200',
              )}
              onClick={() => setView('grid')}
              aria-label="Grid view"
              aria-pressed={view === 'grid'}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              className={cx(
                'rounded-md p-2 transition-colors',
                view === 'list'
                  ? 'bg-slate-700/50 text-cyan-400'
                  : 'text-slate-500 hover:text-slate-200',
              )}
              onClick={() => setView('list')}
              aria-label="List view"
              aria-pressed={view === 'list'}
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {filtered.length ? (
        view === 'grid' ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {filtered.map((device) => (
              <DeviceCard key={device.id} device={device} />
            ))}
          </div>
        ) : (
          <Panel>
            <div className="table-wrap">
              <table className="data-table min-w-[800px]">
                <caption className="sr-only">Connected devices</caption>
                <thead>
                  <tr>
                    <th scope="col">Device name</th>
                    <th scope="col">IP address</th>
                    <th scope="col">Operating system</th>
                    <th scope="col">Last seen</th>
                    <th scope="col">Security status</th>
                    <th scope="col">
                      <span className="sr-only">Details</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((device) => (
                    <tr key={device.id}>
                      <td>
                        <button
                          type="button"
                          className="flex items-center gap-3 text-left"
                          onClick={() => setSelectedId(device.id)}
                        >
                          <span className="rounded-lg bg-slate-800/70 p-2.5 text-cyan-400">
                            <DeviceIcon type={device.type} size={19} />
                          </span>
                          <span className="text-[12px] font-medium text-slate-200 hover:text-cyan-400">
                            {device.name}
                          </span>
                        </button>
                      </td>
                      <td className="font-mono text-[11px]">{device.ip}</td>
                      <td>{device.os}</td>
                      <td>
                        <span title={formatDate(device.lastSeen)}>
                          {relativeTime(device.lastSeen)}
                        </span>
                      </td>
                      <td>
                        <Badge tone={healthTone[deviceHealth(device, data.threats)]} dot>
                          <span className="capitalize">{deviceHealth(device, data.threats)}</span>
                        </Badge>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => setSelectedId(device.id)}
                          aria-label={`View ${device.name} details`}
                        >
                          <ChevronRight size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )
      ) : (
        <Panel>
          <EmptyState
            icon={Search}
            title="No devices found"
            description="Try searching for another name, IP address, or operating system."
            action={<Button onClick={clearFilters}>Clear filters</Button>}
          />
        </Panel>
      )}
      <p className="mt-5 flex items-center gap-2 text-[11px] text-slate-500">
        <ShieldCheck size={13} /> Device protection and network controls are simulated in demo mode.
      </p>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title="Device details"
        description={selected?.id}
      >
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/5 text-cyan-400">
                <DeviceIcon type={selected.type} size={30} />
              </div>
              <div>
                <h3 className="mb-2 text-xl font-semibold text-slate-100">{selected.name}</h3>
                <Badge tone={healthTone[deviceHealth(selected, data.threats)]} dot>
                  <span className="capitalize">{deviceHealth(selected, data.threats)}</span>
                </Badge>
              </div>
            </div>
            <div className="rounded-xl border border-slate-700/50 bg-slate-950/20 p-4">
              <h4 className="mb-4 text-[11px] font-medium uppercase tracking-[.12em] text-slate-500">
                Device information
              </h4>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-5 text-[12px]">
                {[
                  ['IP address', selected.ip],
                  ['Operating system', selected.os],
                  ['MAC address', selected.mac],
                  ['Device type', selected.type],
                  ['Last seen', formatDate(selected.lastSeen)],
                  [
                    'First connected',
                    formatDate(selected.joined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    }),
                  ],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="mb-2 text-slate-500">{label}</dt>
                    <dd
                      className={cx(
                        'break-words text-slate-200',
                        label.includes('address') && 'font-mono text-[11px]',
                        label === 'Device type' && 'capitalize',
                      )}
                    >
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-700/50 p-4">
                <div className="mb-3 flex items-center gap-2 text-[11px] text-slate-500">
                  <ShieldAlert size={14} /> Active threats
                </div>
                <p
                  className={cx(
                    'text-2xl font-semibold',
                    selectedThreats.length ? 'text-amber-400' : 'text-emerald-400',
                  )}
                >
                  {selectedThreats.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-700/50 p-4">
                <div className="mb-3 flex items-center gap-2 text-[11px] text-slate-500">
                  <Activity size={14} /> Connections
                </div>
                <p className="text-2xl font-semibold text-slate-100">
                  {selected.blocked ? 0 : selectedConnections.length}
                </p>
              </div>
            </div>
            <div>
              <h4 className="mb-3 text-[11px] font-medium uppercase tracking-[.12em] text-slate-500">
                Security activity
              </h4>
              {selectedThreats.length ? (
                <div className="divide-y divide-slate-700/40 rounded-xl border border-slate-700/50">
                  {selectedThreats.map((t) => (
                    <div key={t.id} className="flex items-center justify-between gap-3 p-4">
                      <div className="min-w-0">
                        <p className="truncate text-[12px] text-slate-200">{t.name}</p>
                        <p className="mt-1 text-[10px] capitalize text-slate-500">
                          {t.severity} severity <span className="px-1">·</span>{' '}
                          {relativeTime(t.timestamp)}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="shrink-0 rounded-md border border-emerald-400/15 bg-emerald-400/5 p-2 text-emerald-400 hover:bg-emerald-400/15"
                        aria-label={`Resolve ${t.name}`}
                        title="Mark as resolved"
                        onClick={() => resolveThreat(t.id)}
                      >
                        <Check size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-emerald-400/15 bg-emerald-400/5 p-4">
                  <ShieldCheck size={20} className="text-emerald-400" />
                  <p className="text-[12px] text-slate-400">
                    No active threats detected on this device.
                  </p>
                </div>
              )}
            </div>
            <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/5 p-4">
              <div className="mb-2 flex items-center gap-2 text-[12px] font-medium text-cyan-400">
                <Network size={15} /> Simulated network control
              </div>
              <p className="text-[12px] leading-6 text-slate-400">
                {selected.blocked
                  ? 'This device is isolated in the demo. Unblock it to restore its simulated network connections.'
                  : 'Block this device to isolate it and its connections within the demo workspace. Your real network is unaffected.'}
              </p>
            </div>
            <Button
              variant={selected.blocked ? 'primary' : 'danger'}
              onClick={() => toggleDevice(selected.id)}
              className="w-full"
            >
              {selected.blocked ? <Wifi size={16} /> : <Ban size={16} />}
              {selected.blocked ? 'Simulate unblocking device' : 'Simulate blocking device'}
            </Button>
          </div>
        )}
      </Drawer>
    </>
  );
}
