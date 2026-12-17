export type Page = 'overview' | 'threats' | 'network' | 'devices' | 'reports' | 'settings';
export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type ThreatStatus = 'active' | 'blocked' | 'resolved';
export interface Threat {
  id: string;
  name: string;
  category: string;
  severity: Severity;
  source: string;
  deviceId: string;
  timestamp: string;
  status: ThreatStatus;
  description: string;
  requests: number;
}
export interface Device {
  id: string;
  name: string;
  ip: string;
  os: string;
  type: 'computer' | 'phone' | 'server' | 'router' | 'tablet';
  lastSeen: string;
  blocked: boolean;
  mac: string;
  joined: string;
}
export interface Connection {
  id: string;
  source: string;
  destination: string;
  protocol: string;
  bandwidth: number;
  deviceId: string;
  blocked: boolean;
  timestamp: string;
}
export interface Preferences {
  name: string;
  email: string;
  emailAlerts: boolean;
  pushAlerts: boolean;
  weeklyReport: boolean;
  criticalOnly: boolean;
  compactMode: boolean;
  reducedMotion: boolean;
  accent: 'cyan' | 'violet' | 'green';
  autoScan: boolean;
  firewall: boolean;
  intrusionDetection: boolean;
}
export interface ScanResult {
  timestamp: string;
  devicesScanned: number;
  activeThreats: number;
}
export interface DemoData {
  threats: Threat[];
  devices: Device[];
  connections: Connection[];
  preferences: Preferences;
  lastScan: ScanResult | null;
}
