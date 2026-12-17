import {
  ArrowRight,
  Check,
  Circle,
  LoaderCircle,
  Radar,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDemo } from '../store/DemoContext';
import { Badge, Button, Modal } from './ui';

export default function ScanDialog({
  open,
  onClose,
  onReview,
}: {
  open: boolean;
  onClose: () => void;
  onReview: () => void;
}) {
  const { data, recordScan, notify } = useDemo();
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{ devices: number; threats: number } | null>(null);
  useEffect(() => {
    if (!open) return;
    setProgress(0);
    setResult(null);
    const timer = setInterval(() => setProgress((p) => Math.min(100, p + 4)), 160);
    return () => clearInterval(timer);
  }, [open]);
  useEffect(() => {
    if (progress !== 100 || result || !open) return;
    const summary = {
      devices: data.devices.filter((d) => !d.blocked).length,
      threats: data.threats.filter((t) => t.status === 'active').length,
    };
    setResult(summary);
    recordScan({
      timestamp: new Date().toISOString(),
      devicesScanned: summary.devices,
      activeThreats: summary.threats,
    });
    notify('Simulated security scan completed.');
  }, [progress, open, result, data.devices, data.threats, recordScan, notify]);
  const stages = [
    'Discovering connected devices',
    'Inspecting network traffic',
    'Checking threat signatures',
    'Preparing your security summary',
  ];
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={result ? 'Your scan is complete' : 'Security scan in progress'}
      description="Simulation only. This scan inspects the sample data in your demo workspace."
    >
      <div className="scan-display">
        <div className="scan-shield">
          {result ? <ShieldCheck size={38} /> : <Radar size={38} className="animate-pulse" />}
        </div>
        <Badge tone="cyan">Simulated scan</Badge>
        {result ? (
          <>
            <h3 className="mt-4 text-lg font-semibold">A clearer view of your network.</h3>
            <p className="mt-2 text-xs leading-6 text-slate-400">
              {result.threats
                ? 'We found items in the demo data that need your attention.'
                : 'Your demo devices have no active threats.'}
            </p>
            <div className="scan-results">
              <div>
                <strong>{result.devices}</strong>
                <span>Devices scanned</span>
              </div>
              <div>
                <strong className={result.threats ? 'text-amber-400' : 'text-emerald-400'}>
                  {result.threats}
                </strong>
                <span>Active threats found</span>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-slate-700 bg-slate-900/50 p-3 text-left text-xs leading-6 text-slate-400">
              <TriangleAlert size={16} className="mt-1 text-amber-400" />
              <span>
                {data.devices.filter((d) => d.blocked).length} blocked device(s) excluded. Existing
                demo threats are reported without changing their status.
              </span>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button onClick={onClose}>Done</Button>
              <Button variant="primary" onClick={onReview}>
                Review threats <ArrowRight size={14} />
              </Button>
            </div>
          </>
        ) : (
          <>
            <div
              className="scan-progress"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Simulated scan progress"
            >
              <span style={{ width: `${progress}%` }} />
            </div>
            <div className="mb-4 flex justify-between text-[10px] text-slate-400">
              <span aria-live="polite">{stages[Math.min(3, Math.floor(progress / 25))]}</span>
              <span>{progress}%</span>
            </div>
            {stages.map((stage, i) => (
              <div
                className={`scan-stage ${progress >= (i + 1) * 25 ? 'complete' : ''}`}
                key={stage}
              >
                {progress >= (i + 1) * 25 ? (
                  <Check size={15} />
                ) : progress >= i * 25 ? (
                  <LoaderCircle size={15} className="animate-spin text-cyan-400" />
                ) : (
                  <Circle size={13} />
                )}
                <span>{stage}</span>
              </div>
            ))}
            <div className="mt-5 flex justify-end">
              <Button onClick={onClose}>Cancel scan</Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
