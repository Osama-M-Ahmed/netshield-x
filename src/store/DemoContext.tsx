import type { ReactNode } from 'react';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createDemoData } from '../data/mockData';
import type { DemoData, Preferences, ScanResult } from '../types';

export type Toast = { id: number; message: string; type: 'success' | 'error' | 'info' };
const KEY = 'netshield-x-demo-v1';
function readData(): { data: DemoData; error: string | null } {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) {
      const value = JSON.parse(saved);
      const seed = createDemoData();
      if (
        !value ||
        !Array.isArray(value.threats) ||
        !Array.isArray(value.devices) ||
        !Array.isArray(value.connections) ||
        !value.preferences ||
        typeof value.preferences.name !== 'string' ||
        !value.devices.every(
          (d: { id?: unknown; name?: unknown; type?: unknown }) =>
            typeof d.id === 'string' && typeof d.name === 'string' && typeof d.type === 'string',
        ) ||
        !value.threats.every(
          (t: { id?: unknown; requests?: unknown; status?: unknown }) =>
            typeof t.id === 'string' &&
            typeof t.requests === 'number' &&
            ['active', 'blocked', 'resolved'].includes(String(t.status)),
        )
      )
        throw new Error('Invalid demo data');
      return {
        data: { ...value, preferences: { ...seed.preferences, ...value.preferences } },
        error: null,
      };
    }
    return { data: createDemoData(), error: null };
  } catch {
    return {
      data: createDemoData(),
      error: 'Saved demo data could not be loaded. A fresh demo has been restored.',
    };
  }
}
interface DemoContextValue {
  data: DemoData;
  loading: boolean;
  storageError: string | null;
  dismissStorageError: () => void;
  toasts: Toast[];
  dismissToast: (id: number) => void;
  notify: (message: string, type?: Toast['type']) => void;
  resolveThreat: (id: string) => void;
  blockSource: (source: string) => void;
  toggleDevice: (id: string) => void;
  blockConnection: (id: string) => void;
  savePreferences: (prefs: Preferences) => void;
  resetDemo: () => void;
  recordScan: (scan: ScanResult) => void;
}
const DemoContext = createContext<DemoContextValue | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(readData);
  const [data, setData] = useState(initial.data);
  const [loading, setLoading] = useState(true);
  const [storageError, setStorageError] = useState(initial.error);
  const [toasts, setToasts] = useState<Toast[]>([]);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      setStorageError('Browser storage is unavailable. Changes will last for this session.');
    }
  }, [data]);
  const dismissToast = useCallback(
    (id: number) => setToasts((current) => current.filter((t) => t.id !== id)),
    [],
  );
  const notify = useCallback(
    (message: string, type: Toast['type'] = 'success') => {
      const id = Date.now() + Math.random();
      setToasts((current) => [...current.slice(-3), { id, message, type }]);
      setTimeout(() => dismissToast(id), 5000);
    },
    [dismissToast],
  );
  const resolveThreat = (id: string) => {
    setData((d) => ({
      ...d,
      threats: d.threats.map((t) => (t.id === id ? { ...t, status: 'resolved' } : t)),
    }));
    notify('Threat marked as resolved. Demo data updated.');
  };
  const blockSource = (source: string) => {
    setData((d) => ({
      ...d,
      threats: d.threats.map((t) =>
        t.source === source && t.status === 'active' ? { ...t, status: 'blocked' } : t,
      ),
      connections: d.connections.map((c) =>
        c.destination === source ? { ...c, blocked: true } : c,
      ),
    }));
    notify(`Simulated block applied to ${source}.`);
  };
  const toggleDevice = (id: string) => {
    const device = data.devices.find((d) => d.id === id);
    setData((d) => ({
      ...d,
      devices: d.devices.map((item) =>
        item.id === id ? { ...item, blocked: !item.blocked } : item,
      ),
    }));
    notify(
      `${device?.name ?? 'Device'} ${device?.blocked ? 'unblocked' : 'blocked'} in simulation.`,
    );
  };
  const blockConnection = (id: string) => {
    setData((d) => ({
      ...d,
      connections: d.connections.map((c) => (c.id === id ? { ...c, blocked: true } : c)),
    }));
    notify('Connection blocked in simulation.');
  };
  const savePreferences = (preferences: Preferences) => {
    setData((d) => ({ ...d, preferences }));
    notify('Preferences saved successfully.');
  };
  const resetDemo = () => {
    setData(createDemoData());
    window.dispatchEvent(new Event('netshield-demo-reset'));
    notify('Demo reset. All sample data and preferences restored.');
  };
  const recordScan = (lastScan: ScanResult) => setData((d) => ({ ...d, lastScan }));
  return (
    <DemoContext.Provider
      value={{
        data,
        loading,
        storageError,
        dismissStorageError: () => setStorageError(null),
        toasts,
        dismissToast,
        notify,
        resolveThreat,
        blockSource,
        toggleDevice,
        blockConnection,
        savePreferences,
        resetDemo,
        recordScan,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}
export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error('useDemo must be used inside DemoProvider');
  return value;
}
