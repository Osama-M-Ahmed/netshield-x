import type { Device, Threat } from '../types';
export const cx = (...classes: (string | false | undefined)[]) => classes.filter(Boolean).join(' ');
export const formatNumber = (n: number) => new Intl.NumberFormat('en-US').format(n);
export const formatDate = (s: string, options?: Intl.DateTimeFormatOptions) =>
  new Date(s).toLocaleString(
    'en-US',
    options ?? { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' },
  );
export const relativeTime = (s: string) => {
  const m = Math.max(0, Math.floor((Date.now() - new Date(s).getTime()) / 60000));
  return m < 1
    ? 'Just now'
    : m < 60
      ? `${m}m ago`
      : m < 1440
        ? `${Math.floor(m / 60)}h ago`
        : `${Math.floor(m / 1440)}d ago`;
};
export const deviceHealth = (device: Device, threats: Threat[]) =>
  device.blocked
    ? 'blocked'
    : threats.some(
          (t) => t.deviceId === device.id && t.status === 'active' && t.severity === 'critical',
        )
      ? 'at risk'
      : threats.some((t) => t.deviceId === device.id && t.status === 'active')
        ? 'warning'
        : 'healthy';
export function downloadCSV(filename: string, rows: (string | number | boolean)[][]) {
  const csv =
    '\uFEFF' +
    rows
      .map((row) => row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(','))
      .join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
