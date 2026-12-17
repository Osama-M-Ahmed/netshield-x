import {
  ArrowDownLeft,
  ArrowUpDown,
  ArrowUpRight,
  Ban,
  CircleHelp,
  Globe2,
  Network as NetworkIcon,
  ShieldBan,
  Wifi,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Badge,
  Button,
  EmptyState,
  PageHeader,
  Pagination,
  Panel,
  SearchInput,
  Select,
} from '../components/ui';
import { trafficByRange } from '../data/mockData';
import { formatNumber, relativeTime } from '../lib/utils';
import { useDemo } from '../store/DemoContext';

type TrafficRange = '1h' | '24h' | '7d' | '30d';
const ranges: TrafficRange[] = ['1h', '24h', '7d', '30d'];
const rangeNames: Record<TrafficRange, string> = {
  '1h': 'Last hour',
  '24h': 'Last 24 hours',
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
};
const chartTooltip = {
  background: '#182330',
  border: '1px solid #2b3a4c',
  borderRadius: 10,
  color: '#e8edf5',
  fontSize: 12,
  boxShadow: '0 12px 30px #0005',
};

export default function Network() {
  const { data, blockConnection } = useDemo();
  const [range, setRange] = useState<TrafficRange>('24h');
  const [query, setQuery] = useState('');
  const [protocol, setProtocol] = useState('all');
  const [page, setPage] = useState(1);
  const [descending, setDescending] = useState(true);
  const [showAllBlocked, setShowAllBlocked] = useState(false);
  const chartData = useMemo(() => trafficByRange(range), [range]);
  const blockedDeviceIds = new Set(
    data.devices.filter((device) => device.blocked).map((device) => device.id),
  );
  const active = data.connections.filter(
    (connection) => !connection.blocked && !blockedDeviceIds.has(connection.deviceId),
  );
  const blocked = data.connections.filter(
    (connection) => connection.blocked || blockedDeviceIds.has(connection.deviceId),
  );
  const filtered = active
    .filter(
      (connection) =>
        (protocol === 'all' || connection.protocol === protocol) &&
        [
          connection.source,
          connection.destination,
          connection.protocol,
          data.devices.find((device) => device.id === connection.deviceId)?.name ?? '',
        ].some((value) => value.toLowerCase().includes(query.toLowerCase())),
    )
    .sort((a, b) => (descending ? b.bandwidth - a.bandwidth : a.bandwidth - b.bandwidth));
  const pages = Math.max(1, Math.ceil(filtered.length / 6));
  const currentPage = Math.min(page, pages);
  const traffic = active.reduce((total, connection) => total + connection.bandwidth, 0);
  const maxDownload = Math.max(...chartData.map((point) => point.download));
  const maxUpload = Math.max(...chartData.map((point) => point.upload));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Network monitor"
        description="A clear view of every connection. Nothing slips through."
        actions={
          <Badge tone="green" dot>
            Network online
          </Badge>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Current throughput',
            value: traffic.toFixed(1),
            unit: 'Mbps',
            icon: Wifi,
            color: 'text-cyan-400',
            detail: 'Across active connections',
          },
          {
            label: 'Peak download',
            value: maxDownload.toFixed(1),
            unit: 'Mbps',
            icon: ArrowDownLeft,
            color: 'text-cyan-400',
            detail: rangeNames[range],
          },
          {
            label: 'Peak upload',
            value: maxUpload.toFixed(1),
            unit: 'Mbps',
            icon: ArrowUpRight,
            color: 'text-violet-400',
            detail: rangeNames[range],
          },
          {
            label: 'Blocked connections',
            value: formatNumber(blocked.length),
            unit: '',
            icon: ShieldBan,
            color: 'text-amber-400',
            detail: 'Simulated firewall rules',
          },
        ].map((item) => (
          <div key={item.label} className="panel p-5">
            <div className="flex items-center justify-between">
              <span className="metric-label">{item.label}</span>
              <item.icon size={18} className={item.color} />
            </div>
            <div className="mb-2 mt-4 flex items-baseline gap-2">
              <strong className="text-[30px] font-semibold tracking-tight text-slate-100">
                {item.value}
              </strong>
              <span className="text-xs text-slate-500">{item.unit}</span>
            </div>
            <p className="text-xs text-slate-500">{item.detail}</p>
          </div>
        ))}
      </div>

      <Panel
        title="Traffic analytics"
        description="Bandwidth usage across your network"
        actions={
          <div
            className="flex gap-1 rounded-lg border border-slate-700/60 bg-[#0e1621] p-1"
            role="group"
            aria-label="Traffic time range"
          >
            {ranges.map((item) => (
              <button
                key={item}
                onClick={() => setRange(item)}
                aria-pressed={range === item}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${range === item ? 'bg-[#243340] text-cyan-400 shadow-sm' : 'text-slate-500 hover:text-slate-200'}`}
              >
                {item}
              </button>
            ))}
          </div>
        }
      >
        <div className="grid gap-6 p-5 pt-1 md:grid-cols-2">
          {(
            [
              { key: 'download', title: 'Download traffic', color: '#25c8df', icon: ArrowDownLeft },
              { key: 'upload', title: 'Upload traffic', color: '#a78bfa', icon: ArrowUpRight },
            ] as const
          ).map((item) => (
            <div key={item.key} className="min-w-0">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <item.icon size={16} style={{ color: item.color }} />
                  {item.title}
                </div>
                <span className="text-[11px] text-slate-500">Mbps · {rangeNames[range]}</span>
              </div>
              <div
                className="h-[235px] w-full"
                role="img"
                aria-label={`${item.title}, ${rangeNames[range]}, peak ${item.key === 'download' ? maxDownload : maxUpload} megabits per second`}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -24, bottom: 0 }}>
                    <defs>
                      <linearGradient id={`network-${item.key}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={item.color} stopOpacity={0.23} />
                        <stop offset="100%" stopColor={item.color} stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#263240" strokeDasharray="3 5" vertical={false} />
                    <XAxis
                      dataKey="time"
                      tick={{ fill: '#728094', fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      minTickGap={35}
                      tickMargin={12}
                    />
                    <YAxis
                      tick={{ fill: '#728094', fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                    />
                    <Tooltip
                      isAnimationActive={!data.preferences.reducedMotion}
                      contentStyle={chartTooltip}
                      cursor={{ stroke: '#405162', strokeDasharray: '4 4' }}
                      formatter={(value: number) => [
                        `${value.toFixed(1)} Mbps`,
                        item.key === 'download' ? 'Download' : 'Upload',
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey={item.key}
                      stroke={item.color}
                      strokeWidth={2}
                      fill={`url(#network-${item.key})`}
                      animationDuration={600}
                      isAnimationActive={!data.preferences.reducedMotion}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        title="Active connections"
        description={`${active.length} connections moving through your network`}
        actions={
          <Badge tone="cyan" dot>
            Live simulation
          </Badge>
        }
      >
        <div className="toolbar flex flex-col gap-3 px-5 pb-5 sm:flex-row">
          <div className="w-full sm:max-w-sm">
            <SearchInput
              value={query}
              onChange={(value) => {
                setQuery(value);
                setPage(1);
              }}
              placeholder="Search IP, destination, or device…"
            />
          </div>
          <Select
            aria-label="Filter protocol"
            value={protocol}
            onChange={(event) => {
              setProtocol(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All protocols</option>
            {Array.from(new Set(data.connections.map((connection) => connection.protocol))).map(
              (value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ),
            )}
          </Select>
        </div>
        {filtered.length > 0 ? (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Source / device</th>
                    <th>Destination</th>
                    <th>Protocol</th>
                    <th>
                      <button
                        className="inline-flex items-center gap-2"
                        onClick={() => setDescending((value) => !value)}
                        aria-label={`Sort bandwidth ${descending ? 'ascending' : 'descending'}`}
                      >
                        Bandwidth
                        <ArrowUpDown size={13} />
                      </button>
                    </th>
                    <th className="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice((currentPage - 1) * 6, currentPage * 6).map((connection) => (
                    <tr key={connection.id}>
                      <td>
                        <div className="font-mono text-xs text-slate-300">{connection.source}</div>
                        <div className="mt-1 text-[11px] text-slate-500">
                          {data.devices.find((device) => device.id === connection.deviceId)?.name ??
                            'Unknown device'}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <Globe2 size={14} className="shrink-0 text-slate-500" />
                          <span className="font-mono text-xs">{connection.destination}</span>
                        </div>
                      </td>
                      <td>
                        <Badge tone={connection.protocol === 'HTTPS' ? 'green' : 'slate'}>
                          {connection.protocol}
                        </Badge>
                      </td>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className="min-w-[62px] text-xs tabular-nums">
                            {connection.bandwidth.toFixed(1)} Mbps
                          </span>
                          <div className="h-1 w-14 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-cyan-400/70"
                              style={{
                                width: `${Math.min(100, (connection.bandwidth / Math.max(...active.map((item) => item.bandwidth), 1)) * 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-700 px-2.5 py-1.5 text-[11px] text-slate-400 transition-colors hover:border-red-400/40 hover:bg-red-400/5 hover:text-red-400"
                          onClick={() => blockConnection(connection.id)}
                          aria-label={`Simulate blocking connection to ${connection.destination}`}
                        >
                          <Ban size={12} />
                          Simulate block
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={currentPage}
              pages={pages}
              onChange={setPage}
              total={filtered.length}
              pageSize={6}
            />
          </>
        ) : (
          <EmptyState
            icon={NetworkIcon}
            title="No connections found"
            description="Try a different destination, device, or protocol."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('');
                  setProtocol('all');
                }}
              >
                Clear filters
              </Button>
            }
          />
        )}
      </Panel>

      <Panel
        title="Blocked connections"
        description="Suspicious traffic stopped by your simulated firewall"
        actions={
          blocked.length > 4 ? (
            <Button variant="ghost" onClick={() => setShowAllBlocked((value) => !value)}>
              {showAllBlocked ? 'Show less' : `View all (${blocked.length})`}
            </Button>
          ) : undefined
        }
      >
        {blocked.length > 0 ? (
          <div className="divide-y divide-slate-700/40 px-5">
            {blocked.slice(0, showAllBlocked ? undefined : 4).map((connection) => (
              <div
                key={connection.id}
                className="flex flex-wrap items-center gap-3 py-4 sm:flex-nowrap"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-400/15 bg-red-400/[0.07] text-red-400">
                  <ShieldBan size={17} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-xs text-slate-300">
                    {connection.destination}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {connection.source} <span className="mx-1">→</span> {connection.protocol}{' '}
                    connection
                  </p>
                </div>
                <Badge tone="red">Blocked</Badge>
                <span className="min-w-[72px] text-right text-[11px] text-slate-500">
                  {relativeTime(connection.timestamp)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={ShieldBan}
            title="No blocked connections"
            description="Connections you block in this demo will appear here."
          />
        )}
      </Panel>
      <p className="flex items-start gap-2 px-1 text-[11px] leading-relaxed text-slate-500">
        <CircleHelp size={14} className="mt-0.5 shrink-0" />
        Traffic and connection activity are simulated. Blocking a connection updates this demo only.
      </p>
    </div>
  );
}
