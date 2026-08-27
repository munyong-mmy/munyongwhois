export interface DnsRecordResult {
  a?: string[];
  aaaa?: string[];
  cname?: string[];
  mx?: { exchange: string; priority: number }[];
  txt?: string[][];
  ns?: string[];
  soa?: {
    nsname: string;
    hostmaster: string;
    serial: number;
    refresh: number;
    retry: number;
    expire: number;
    minttl: number;
  };
  ptr?: string[];
}

export interface AsnGeoInfo {
  ip: string;
  asn?: string;
  asOwner?: string;
  asName?: string;
  org?: string;
  isp?: string;
  country?: string;
  countryCode?: string;
  city?: string;
  region?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  range?: string;
  reverseDns?: string;
  isBogus?: boolean;
}

export interface SecurityHeaderCheck {
  header: string;
  value: string | null;
  present: boolean;
  score: 'good' | 'warning' | 'missing';
  description: string;
}

export interface HttpResponseInfo {
  url: string;
  protocol: string;
  statusCode: number;
  statusText: string;
  responseTimeMs: number;
  httpVersion: string;
  headers: Record<string, string>;
  securityHeaders: SecurityHeaderCheck[];
  securityScore: number;
  contentType: string;
  contentLength: number;
  title?: string;
  metaDescription?: string;
  metaKeywords?: string;
  openGraph?: Record<string, string>;
  redirectChain?: { url: string; status: number }[];
  bodySnippet?: string;
}

export interface FaviconInfo {
  found: boolean;
  url?: string;
  mimeType?: string;
  sizeBytes?: number;
  dataUri?: string;
  md5?: string;
  sha256?: string;
  shodanMurmur3?: number;
  shodanQuery?: string;
}

export interface SslCertInfo {
  valid: boolean;
  subject?: {
    commonName?: string;
    organization?: string;
    organizationalUnit?: string;
    country?: string;
    locality?: string;
    state?: string;
  };
  issuer?: {
    commonName?: string;
    organization?: string;
    country?: string;
  };
  validFrom?: string;
  validTo?: string;
  daysRemaining?: number;
  sans?: string[];
  serialNumber?: string;
  fingerprintSha1?: string;
  fingerprintSha256?: string;
  signatureAlgorithm?: string;
  protocol?: string;
  cipher?: string;
  error?: string;
  validationError?: string;
}

export interface PortProbeResult {
  port: number;
  service: string;
  open: boolean;
  latencyMs?: number;
  banner?: string;
  method?: 'tcp-connect';
}

export interface TechStackItem {
  name: string;
  category: 'Web Server' | 'CDN / Proxy' | 'Framework' | 'Language' | 'Security / WAF' | 'CMS / Platform' | 'Analytics / Tag';
  confidence: 'High' | 'Medium';
  icon?: string;
  evidence: string;
}

export interface AiAnalysisResult {
  summary: string;
  threatLevel: 'Low' | 'Medium' | 'High' | 'Informational';
  riskScore: number; // 0-100
  keyFindings: string[];
  recommendations: string[];
  infrastructureInsight: string;
}

export interface RdapInfo {
  query: string;
  type: 'domain' | 'ip';
  handle?: string;
  name?: string;
  status: string[];
  registrar?: string;
  registrant?: string;
  createdAt?: string;
  updatedAt?: string;
  expiresAt?: string;
  nameservers: string[];
  network?: {
    startAddress?: string;
    endAddress?: string;
    ipVersion?: string;
    country?: string;
  };
  sourceUrl?: string;
  error?: string;
}

export interface ReconReport {
  target: {
    input: string;
    domain?: string;
    ip: string;
    port: number;
    protocol: 'http' | 'https';
    fullUrl: string;
    timestamp: string;
  };
  geoAsn: AsnGeoInfo;
  dns: DnsRecordResult;
  rdap?: RdapInfo;
  http: HttpResponseInfo;
  favicon?: FaviconInfo;
  ssl?: SslCertInfo;
  ports: PortProbeResult[];
  techStack: TechStackItem[];
  aiAnalysis?: AiAnalysisResult;
  queryDurationMs: number;
}
