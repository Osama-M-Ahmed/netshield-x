import type { DemoData, Device, Severity, Threat } from '../types';

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
const deviceSeeds: [string, Device['type'], string][] = [
  ['Alex’s MacBook Pro', 'computer', 'macOS Sonoma'],
  ['Design workstation', 'computer', 'Windows 11 Pro'],
  ['Production server', 'server', 'Ubuntu 24.04 LTS'],
  ['Office gateway', 'router', 'UniFi OS 4.0'],
  ['Alex’s iPhone', 'phone', 'iOS 18.1'],
  ['Meeting room iPad', 'tablet', 'iPadOS 18.1'],
  ['Dev workstation', 'computer', 'Ubuntu 24.04 LTS'],
  ['Backup server', 'server', 'Debian 12'],
  ['Sarah’s MacBook Air', 'computer', 'macOS Sonoma'],
  ['Marketing desktop', 'computer', 'Windows 11'],
  ['Pixel 9 Pro', 'phone', 'Android 15'],
  ['Office access point', 'router', 'UniFi OS 4.0'],
  ['Build runner', 'server', 'Ubuntu 24.04 LTS'],
  ['Finance workstation', 'computer', 'Windows 11 Pro'],
  ['David’s laptop', 'computer', 'Windows 11'],
  ['Guest iPhone', 'phone', 'iOS 18.0'],
  ['Studio Mac mini', 'computer', 'macOS Sequoia'],
  ['NAS storage', 'server', 'TrueNAS 24.10'],
  ['Conference display', 'tablet', 'Android 14'],
  ['Engineering laptop', 'computer', 'Fedora 41'],
  ['Test device', 'phone', 'Android 15'],
  ['Reception desktop', 'computer', 'Windows 11'],
  ['Security gateway', 'router', 'pfSense 2.7'],
  ['Lab workstation', 'computer', 'Windows 11 Pro'],
];
const threatSeeds: [string, string, Severity][] = [
  ['SQL injection attempt', 'Web attack', 'critical'],
  ['Suspicious outbound traffic', 'Malware', 'high'],
  ['Brute-force login attempt', 'Authentication', 'high'],
  ['Port scanning detected', 'Reconnaissance', 'medium'],
  ['Unusual DNS activity', 'DNS anomaly', 'medium'],
  ['Malicious file detected', 'Malware', 'high'],
  ['Untrusted certificate', 'Certificate', 'low'],
  ['Abnormal data transfer', 'Data exfiltration', 'medium'],
  ['DDoS traffic detected', 'Denial of service', 'critical'],
  ['Phishing domain blocked', 'Phishing', 'high'],
  ['Malicious IP connection', 'Malware', 'high'],
  ['Cross-site scripting attempt', 'Web attack', 'medium'],
  ['Credential stuffing', 'Authentication', 'high'],
  ['Suspicious DNS request', 'DNS anomaly', 'medium'],
  ['Exploit attempt blocked', 'Web attack', 'critical'],
  ['Botnet callback blocked', 'Malware', 'critical'],
  ['Remote access attempt', 'Authentication', 'high'],
  ['Known tracker blocked', 'Privacy', 'low'],
  ['Invalid TLS handshake', 'Certificate', 'low'],
  ['Malware download blocked', 'Malware', 'high'],
  ['Suspicious script blocked', 'Web attack', 'medium'],
  ['Unauthorized port access', 'Reconnaissance', 'medium'],
  ['Failed SSH authentication', 'Authentication', 'medium'],
  ['DNS tunneling detected', 'DNS anomaly', 'high'],
  ['Outdated client signature', 'Vulnerability', 'low'],
  ['Unusual login location', 'Authentication', 'medium'],
  ['Expired certificate', 'Certificate', 'low'],
  ['Network policy violation', 'Policy', 'medium'],
  ['Potential ARP spoofing', 'Network attack', 'high'],
  ['Unexpected service discovery', 'Reconnaissance', 'low'],
  ['Suspicious file quarantine', 'Malware', 'medium'],
  ['Rate limit exceeded', 'Policy', 'low'],
];
export function createDemoData(): DemoData {
  const devices: Device[] = deviceSeeds.map(([name, type, os], i) => ({
    id: `dev-${i + 1}`,
    name,
    type,
    os,
    ip: `192.168.1.${10 + i}`,
    lastSeen: ago(i < 20 ? i * 2 : (i - 18) * 45),
    blocked: i === 23,
    mac: `A4:83:E7:2B:${(40 + i).toString(16).toUpperCase()}:0${i % 10}`,
    joined: ago(43200 + i * 720),
  }));
  const sources = [
    '185.220.101.42',
    '103.224.182.251',
    '45.155.205.233',
    '91.240.118.72',
    '198.51.100.82',
    '203.0.113.54',
    '192.0.2.143',
    '198.51.100.29',
  ];
  const threats: Threat[] = threatSeeds.map(([name, category, severity], i) => ({
    id: `NS-${1048 - i}`,
    name,
    category,
    severity,
    source: sources[i % sources.length],
    deviceId: devices[i < 8 ? [2, 1, 2, 0, 3, 1, 0, 3][i] : (i * 7) % 24].id,
    timestamp: ago(i < 10 ? 2 + i * 7 : 90 + (i - 10) * 395),
    status: i < 8 ? 'active' : i < 22 ? 'blocked' : 'resolved',
    description: `${name} was identified by the ${category.toLowerCase()} detection engine. Traffic from ${sources[i % sources.length]} matched a simulated security signature. Review the source and affected device before choosing a response. All data and protection actions in this workspace are simulated.`,
    requests: i < 8 ? 12 + i * 17 : i < 22 ? 430 + i * 29 : 3 + i * 2,
  }));
  const destinations = [
    'api.github.com',
    'cloudflare-dns.com',
    'storage.googleapis.com',
    'api.figma.com',
    'cdn.jsdelivr.net',
    'updates.apple.com',
    'slack.com',
    'registry.npmjs.org',
  ];
  return {
    devices,
    threats,
    connections: Array.from({ length: 22 }, (_, i) => ({
      id: `conn-${i + 1}`,
      source: devices[i % 20].ip,
      destination: i > 18 ? sources[i % sources.length] : destinations[i % destinations.length],
      protocol: ['HTTPS', 'DNS', 'HTTPS', 'SSH', 'HTTPS', 'TCP'][i % 6],
      bandwidth: Number((0.4 + ((i * 37) % 127) / 10).toFixed(1)),
      deviceId: devices[i % 20].id,
      blocked: i > 18,
      timestamp: ago(i * 8),
    })),
    preferences: {
      name: 'Alex Morgan',
      email: 'alex@netshield.io',
      emailAlerts: true,
      pushAlerts: true,
      weeklyReport: false,
      criticalOnly: false,
      compactMode: false,
      reducedMotion: false,
      accent: 'cyan',
      autoScan: true,
      firewall: true,
      intrusionDetection: true,
    },
    lastScan: null,
  };
}

export type TrafficRange = '1h' | '24h' | '7d' | '30d';
export function trafficByRange(range: TrafficRange) {
  const counts = { '1h': 13, '24h': 25, '7d': 28, '30d': 30 };
  return Array.from({ length: counts[range] }, (_, i) => {
    const wave = Math.sin(i * 1.7) * 9 + Math.sin(i * 0.8) * 12;
    const boost = i > 9 && i < 15 ? 38 : i > 18 && i < 22 ? 23 : 0;
    const time =
      range === '24h'
        ? `${String(i).padStart(2, '0')}:00`
        : range === '1h'
          ? `${String(i * 5).padStart(2, '0')}m`
          : range === '7d'
            ? `${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][Math.floor(i / 4)]} ${String((i % 4) * 6).padStart(2, '0')}:00`
            : `Day ${i + 1}`;
    return {
      time,
      download: Math.max(12, Math.round(38 + wave + boost)),
      upload: Math.max(5, Math.round(14 + wave * 0.38 + boost * 0.3)),
    };
  });
}
