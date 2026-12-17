import {
  Bell,
  Check,
  CheckCheck,
  ChevronRight,
  CircleHelp,
  Database,
  Info,
  Paintbrush,
  RotateCcw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useId, useState } from 'react';
import { Badge, Button, Modal, PageHeader, Panel, Toggle } from '../components/ui';
import { useDemo } from '../store/DemoContext';
import type { Preferences } from '../types';

const accents: { value: Preferences['accent']; name: string; color: string }[] = [
  { value: 'cyan', name: 'Signal cyan', color: '#25c8df' },
  { value: 'violet', name: 'Orbit violet', color: '#a78bfa' },
  { value: 'green', name: 'Pulse green', color: '#34d399' },
];

export default function Settings() {
  const { data, savePreferences, resetDemo } = useDemo();
  const [draft, setDraft] = useState<Preferences>({ ...data.preferences });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [resetOpen, setResetOpen] = useState(false);
  const id = useId();
  const dirty = JSON.stringify(draft) !== JSON.stringify(data.preferences);
  const initials =
    draft.name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'NS';

  useEffect(() => {
    setDraft({ ...data.preferences });
    setErrors({});
  }, [data.preferences]);

  function update<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    if (key === 'name' || key === 'email')
      setErrors((previous) => ({ ...previous, [key]: undefined }));
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    if (!draft.name.trim()) nextErrors.name = 'Enter a display name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim()))
      nextErrors.email = 'Enter a valid email address.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      document.getElementById(`${id}-${nextErrors.name ? 'name' : 'email'}`)?.focus();
      return;
    }
    savePreferences({ ...draft, name: draft.name.trim(), email: draft.email.trim() });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="YOUR WORKSPACE"
        title="Settings"
        description="A little more personal. Just as protected."
        actions={
          <Badge tone="cyan" dot>
            Local preferences
          </Badge>
        }
      />

      <form onSubmit={handleSave} noValidate className="space-y-6">
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,1fr)]">
          <div className="space-y-6">
            <Panel
              title="Profile"
              description="Your identity within this demo workspace."
              actions={<UserRound size={17} className="text-slate-500" />}
            >
              <div className="flex items-center gap-4 border-b border-slate-800 px-5 py-5 sm:px-6">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-400/10 text-lg font-semibold text-cyan-400">
                  {initials}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-100">
                    {draft.name || 'Your profile'}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                    <ShieldCheck size={13} className="text-emerald-400" />
                    Workspace administrator
                  </div>
                </div>
                <span className="ml-auto hidden sm:block">
                  <Badge tone="green" dot>
                    Active
                  </Badge>
                </span>
              </div>
              <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
                <div>
                  <label className="field-label" htmlFor={`${id}-name`}>
                    Display name
                  </label>
                  <input
                    id={`${id}-name`}
                    className="input w-full"
                    value={draft.name}
                    onChange={(event) => update('name', event.target.value)}
                    maxLength={60}
                    autoComplete="name"
                    required
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? `${id}-name-error` : undefined}
                  />
                  {errors.name && (
                    <p id={`${id}-name-error`} className="mt-2 text-xs text-red-400" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>
                <div>
                  <label className="field-label" htmlFor={`${id}-email`}>
                    Email address
                  </label>
                  <input
                    id={`${id}-email`}
                    className="input w-full"
                    type="email"
                    value={draft.email}
                    onChange={(event) => update('email', event.target.value)}
                    maxLength={120}
                    autoComplete="email"
                    required
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? `${id}-email-error` : undefined}
                  />
                  {errors.email && (
                    <p id={`${id}-email-error`} className="mt-2 text-xs text-red-400" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>
                <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500 sm:col-span-2">
                  <Info size={14} className="mt-0.5 shrink-0" />
                  Profile details stay in this browser. Demo mode does not send emails.
                </p>
              </div>
            </Panel>

            <Panel
              title="Notifications"
              description="Choose what deserves your attention."
              actions={<Bell size={17} className="text-slate-500" />}
            >
              <div className="divide-y divide-slate-800/80 px-5 sm:px-6">
                <div className="py-5">
                  <Toggle
                    checked={draft.emailAlerts}
                    onChange={(value) => update('emailAlerts', value)}
                    label="Email alerts"
                    description="Save your preference for security alert emails."
                  />
                </div>
                <div className="py-5">
                  <Toggle
                    checked={draft.pushAlerts}
                    onChange={(value) => update('pushAlerts', value)}
                    label="In-app notifications"
                    description="Show feedback when simulated security actions finish."
                  />
                </div>
                <div className="py-5">
                  <Toggle
                    checked={draft.criticalOnly}
                    onChange={(value) => update('criticalOnly', value)}
                    label="Critical threats only"
                    description="Prioritize critical events in the notification center."
                  />
                </div>
                <div className="py-5">
                  <Toggle
                    checked={draft.weeklyReport}
                    onChange={(value) => update('weeklyReport', value)}
                    label="Weekly security digest"
                    description="Save your preference for a weekly report summary."
                  />
                </div>
              </div>
            </Panel>

            <Panel
              title="Appearance"
              description="Keep your workspace comfortable and focused."
              actions={<Paintbrush size={17} className="text-slate-500" />}
            >
              <div className="px-5 pt-5 sm:px-6">
                <fieldset>
                  <legend className="mb-3 text-sm font-medium text-slate-200">Accent color</legend>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {accents.map((accent) => (
                      <label key={accent.value} className="relative cursor-pointer">
                        <input
                          type="radio"
                          name={`${id}-accent`}
                          value={accent.value}
                          checked={draft.accent === accent.value}
                          onChange={() => update('accent', accent.value)}
                          className="peer sr-only"
                        />
                        <span
                          className={`flex items-center gap-2.5 rounded-lg border px-3 py-3 text-xs transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cyan-400 ${draft.accent === accent.value ? 'border-slate-500 bg-slate-800/75 text-slate-100' : 'border-slate-700/70 text-slate-400 hover:border-slate-500'}`}
                        >
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ background: accent.color }}
                          />
                          {accent.name}
                          {draft.accent === accent.value && (
                            <Check size={13} className="ml-auto" style={{ color: accent.color }} />
                          )}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="mt-5 divide-y divide-slate-800/80 border-t border-slate-800/80">
                  <div className="py-5">
                    <Toggle
                      checked={draft.compactMode}
                      onChange={(value) => update('compactMode', value)}
                      label="Compact layout"
                      description="Fit more table rows and information on your screen."
                    />
                  </div>
                  <div className="py-5">
                    <Toggle
                      checked={draft.reducedMotion}
                      onChange={(value) => update('reducedMotion', value)}
                      label="Reduce motion"
                      description="Minimize decorative transitions and animations."
                    />
                  </div>
                </div>
              </div>
            </Panel>
          </div>

          <div className="space-y-6">
            <Panel
              title="Security preferences"
              description="Configure your simulated protection."
              actions={<ShieldCheck size={17} className="text-cyan-400" />}
            >
              <div className="px-5 sm:px-6">
                <div className="my-5 flex items-start gap-2.5 rounded-lg border border-cyan-400/15 bg-cyan-400/5 p-3 text-xs leading-relaxed text-slate-400">
                  <Info size={15} className="mt-0.5 shrink-0 text-cyan-400" />
                  <span>
                    These controls simulate security settings. They do not change your device or
                    network configuration.
                  </span>
                </div>
                <div className="divide-y divide-slate-800/80">
                  <div className="py-5">
                    <Toggle
                      checked={draft.firewall}
                      onChange={(value) => update('firewall', value)}
                      label="Network firewall"
                      description="Simulate filtering suspicious network connections."
                    />
                  </div>
                  <div className="py-5">
                    <Toggle
                      checked={draft.intrusionDetection}
                      onChange={(value) => update('intrusionDetection', value)}
                      label="Intrusion detection"
                      description="Simulate monitoring for unusual activity."
                    />
                  </div>
                  <div className="py-5">
                    <Toggle
                      checked={draft.autoScan}
                      onChange={(value) => update('autoScan', value)}
                      label="Automatic scan preference"
                      description="Save your preference for automatic simulated scans."
                    />
                  </div>
                </div>
                {(!draft.firewall || !draft.intrusionDetection) && (
                  <p
                    className="mb-5 rounded-lg border border-amber-400/20 bg-amber-400/5 p-3 text-xs leading-relaxed text-amber-300"
                    role="status"
                  >
                    Your simulated protection status will reflect disabled security features after
                    saving.
                  </p>
                )}
              </div>
            </Panel>

            <Panel
              title="Demo workspace"
              description="Explore freely. Start fresh at any time."
              actions={<Database size={17} className="text-slate-500" />}
            >
              <div className="space-y-5 p-5 sm:p-6">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { name: 'Devices', value: data.devices.length },
                    { name: 'Threats', value: data.threats.length },
                    { name: 'Connections', value: data.connections.length },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="rounded-lg border border-slate-800 bg-slate-950/25 p-3"
                    >
                      <p className="text-lg font-semibold tracking-tight text-slate-100">
                        {item.value}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">{item.name}</p>
                    </div>
                  ))}
                </div>
                <div className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-400">
                  <SlidersHorizontal size={15} className="mt-0.5 shrink-0 text-slate-500" />
                  <p>
                    Your actions and preferences are saved automatically to this browser once
                    applied.
                  </p>
                </div>
                <div className="border-t border-slate-800 pt-5">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setResetOpen(true)}
                    className="w-full"
                  >
                    <RotateCcw size={15} />
                    Reset demo data
                  </Button>
                  <p className="mt-2.5 text-center text-[11px] leading-relaxed text-slate-500">
                    Restores the original data and preferences.
                  </p>
                </div>
              </div>
            </Panel>

            <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-900/20 p-5">
              <div className="rounded-lg bg-slate-800/70 p-2 text-slate-400">
                <CircleHelp size={17} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-300">Built for exploration</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Every threat, connection, and scan in NetShield X uses realistic demo data. No
                  live network access is required.
                </p>
                <a
                  href="#reports"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
                >
                  Explore your reports
                  <ChevronRight size={13} />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-[#121a25] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="flex items-center gap-2 text-xs text-slate-400" role="status">
            {dirty ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                You have unsaved changes
              </>
            ) : (
              <>
                <CheckCheck size={15} className="text-emerald-400" />
                All preferences are saved
              </>
            )}
          </p>
          <div className="flex gap-2">
            {dirty && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setDraft({ ...data.preferences });
                  setErrors({});
                }}
              >
                Discard changes
              </Button>
            )}
            <Button type="submit" variant="primary" disabled={!dirty}>
              <Save size={15} />
              Save preferences
            </Button>
          </div>
        </div>
      </form>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset your demo workspace?"
        description="This restores the original threats, devices, connections, and preferences in this browser."
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-lg border border-amber-400/20 bg-amber-400/5 p-4 text-sm leading-relaxed text-slate-300">
            <RotateCcw size={18} className="mt-0.5 shrink-0 text-amber-400" />
            <p>
              Your simulated blocks, resolved threats, scan history, and saved preferences will be
              cleared. You can continue exploring with fresh demo data.
            </p>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setResetOpen(false)}>
              Keep my workspace
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => {
                resetDemo();
                setResetOpen(false);
              }}
            >
              <RotateCcw size={15} />
              Reset demo data
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
