import express from 'express';
import path from 'path';
import dns from 'dns/promises';
import net from 'net';
import tls from 'tls';
import http from 'http';
import https from 'https';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Lazy init Gemini SDK
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// -------------------------------------------------------------
// MurmurHash3 (32-bit signed integer) for Shodan Favicon Hash
// -------------------------------------------------------------
function murmur3_32(str: string, seed = 0): number {
  let h1 = seed >>> 0;
  const c1 = 0xcc9e2d51;
  const c2 = 0x1b873593;
  const len = str.length;
  const nblocks = Math.floor(len / 4);

  for (let i = 0; i < nblocks; i++) {
    const k1 =
      (str.charCodeAt(i * 4) & 0xff) |
      ((str.charCodeAt(i * 4 + 1) & 0xff) << 8) |
      ((str.charCodeAt(i * 4 + 2) & 0xff) << 16) |
      ((str.charCodeAt(i * 4 + 3) & 0xff) << 24);

    let k = Math.imul(k1, c1);
    k = (k << 15) | (k >>> 17);
    k = Math.imul(k, c2);

    h1 ^= k;
    h1 = (h1 << 13) | (h1 >>> 19);
    h1 = Math.imul(h1, 5) + 0xe6546b64;
  }

  let k1 = 0;
  const tail = len % 4;
  const tailIdx = nblocks * 4;

  if (tail === 3) {
    k1 ^= (str.charCodeAt(tailIdx + 2) & 0xff) << 16;
  }
  if (tail >= 2) {
    k1 ^= (str.charCodeAt(tailIdx + 1) & 0xff) << 8;
  }
  if (tail >= 1) {
    k1 ^= str.charCodeAt(tailIdx) & 0xff;
    k1 = Math.imul(k1, c1);
    k1 = (k1 << 15) | (k1 >>> 17);
    k1 = Math.imul(k1, c2);
    h1 ^= k1;
  }

  h1 ^= len;
  h1 ^= h1 >>> 16;
  h1 = Math.imul(h1, 0x85ebca6b);
  h1 ^= h1 >>> 13;
  h1 = Math.imul(h1, 0xc2b2ae35);
  h1 ^= h1 >>> 16;

  // Return signed 32-bit int as used by Shodan
  return h1 | 0;
}

function calculateShodanFaviconHash(buffer: Buffer): number {
  // Convert buffer to base64 and wrap with newlines every 76 chars + trailing newline (RFC standard)
  const b64 = buffer.toString('base64');
  let formatted = '';
  for (let i = 0; i < b64.length; i += 76) {
    formatted += b64.slice(i, i + 76) + '\n';
  }
  return murmur3_32(formatted);
}

// -------------------------------------------------------------
// Helper: Parse target input (URL, domain, IP:port, etc.)
// -------------------------------------------------------------
function parseTargetInput(input: string): {
  rawInput: string;
  protocol: 'http' | 'https';
  host: string;
  port: number;
  pathname: string;
  isIp: boolean;
} {
  let cleaned = input.trim();
  let protocol: 'http' | 'https' = 'https';
  let host = '';
  let port = 0;
  let pathname = '/';

  if (/^https?:\/\//i.test(cleaned)) {
    try {
      const url = new URL(cleaned);
      protocol = url.protocol === 'http:' ? 'http' : 'https';
      host = url.hostname;
      port = url.port ? parseInt(url.port, 10) : protocol === 'https' ? 443 : 80;
      pathname = url.pathname || '/';
      if (url.search) pathname += url.search;
    } catch {
      cleaned = cleaned.replace(/^https?:\/\//i, '');
    }
  }

  if (!host) {
    // Check if format is host:port
    const slashIdx = cleaned.indexOf('/');
    let hostPortPart = cleaned;
    if (slashIdx !== -1) {
      hostPortPart = cleaned.substring(0, slashIdx);
      pathname = cleaned.substring(slashIdx);
    }

    if (hostPortPart.includes(':')) {
      const parts = hostPortPart.split(':');
      host = parts[0];
      const parsedPort = parseInt(parts[1], 10);
      if (!isNaN(parsedPort) && parsedPort > 0 && parsedPort <= 65535) {
        port = parsedPort;
        protocol = port === 443 || port === 8443 ? 'https' : 'http';
      }
    } else {
      host = hostPortPart;
    }
  }

  if (!port) {
    port = protocol === 'https' ? 443 : 80;
  }

  const isIp = net.isIP(host) !== 0;

  return {
    rawInput: input,
    protocol,
    host,
    port,
    pathname: pathname || '/',
    isIp,
  };
}

// -------------------------------------------------------------
// DNS Resolution
// -------------------------------------------------------------
async function resolveDns(domain: string): Promise<Record<string, any>> {
  const result: Record<string, any> = {};

  const safeLookup = async <T>(fn: () => Promise<T>): Promise<T | undefined> => {
    try {
      return await fn();
    } catch {
      return undefined;
    }
  };

  const [a, aaaa, cname, mx, txt, ns, soa] = await Promise.all([
    safeLookup(() => dns.resolve4(domain)),
    safeLookup(() => dns.resolve6(domain)),
    safeLookup(() => dns.resolveCname(domain)),
    safeLookup(() => dns.resolveMx(domain)),
    safeLookup(() => dns.resolveTxt(domain)),
    safeLookup(() => dns.resolveNs(domain)),
    safeLookup(() => dns.resolveSoa(domain)),
  ]);

  if (a && a.length > 0) result.a = a;
  if (aaaa && aaaa.length > 0) result.aaaa = aaaa;
  if (cname && cname.length > 0) result.cname = cname;
  if (mx && mx.length > 0) result.mx = mx;
  if (txt && txt.length > 0) result.txt = txt;
  if (ns && ns.length > 0) result.ns = ns;
  if (soa) result.soa = soa;

  return result;
}

// -------------------------------------------------------------
// IP Geo & ASN Intelligence (Multi-source) & Custom ASN Mapping
// -------------------------------------------------------------
const LGUPLUS_ASNS = new Set(['17858', '10059', '9316', '9950', '17853', '3786', '4753', '9688', '17610']);

function isLgUplusAsn(asnStr?: string): boolean {
  if (!asnStr) return false;
  const num = String(asnStr).replace(/[^0-9]/g, '');
  return LGUPLUS_ASNS.has(num);
}

function normalizeAsnInfo(info: Record<string, any>): Record<string, any> {
  if (info.asn && isLgUplusAsn(info.asn)) {
    const num = String(info.asn).replace(/[^0-9]/g, '');
    info.asOwner = 'LGuplus';
    info.asName = `AS${num} LGuplus`;
    info.isp = 'LGuplus';
    info.org = 'LGuplus';
  }
  return info;
}

async function lookupIpAsn(ip: string): Promise<Record<string, any>> {
  // Try ipwho.is (fast & detailed)
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: controller.signal,
      headers: { 'User-Agent': 'OSINT-Inspector/1.0' },
    });
    clearTimeout(timeout);

    if (res.ok) {
      const data: any = await res.json();
      if (data && data.success !== false) {
        return normalizeAsnInfo({
          ip: data.ip || ip,
          asn: data.connection?.asn ? `AS${data.connection.asn}` : undefined,
          asOwner: data.connection?.org || data.connection?.isp || undefined,
          asName: data.connection?.asn ? `AS${data.connection.asn} ${data.connection?.org || ''}` : undefined,
          org: data.connection?.org || data.org,
          isp: data.connection?.isp || data.isp,
          country: data.country,
          countryCode: data.country_code,
          city: data.city,
          region: data.region,
          latitude: data.latitude,
          longitude: data.longitude,
          timezone: data.timezone?.id || data.timezone?.utc,
          range: data.connection?.range || undefined,
          isBogus: false,
        });
      }
    }
  } catch (err) {
    // Fallback below
  }

  // Fallback: ipapi.co
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, {
      signal: controller.signal,
      headers: { 'User-Agent': 'OSINT-Inspector/1.0' },
    });
    clearTimeout(timeout);

    if (res.ok) {
      const data: any = await res.json();
      if (data && !data.error) {
        return normalizeAsnInfo({
          ip: data.ip || ip,
          asn: data.asn,
          asOwner: data.org,
          asName: data.asn ? `${data.asn} ${data.org || ''}` : undefined,
          org: data.org,
          isp: data.org,
          country: data.country_name,
          countryCode: data.country_code,
          city: data.city,
          region: data.region,
          latitude: data.latitude,
          longitude: data.longitude,
          timezone: data.timezone,
          isBogus: false,
        });
      }
    }
  } catch {
    // Continue
  }

  return { ip, isBogus: false };
}

// -------------------------------------------------------------
// SSL / TLS Certificate Inspection
// -------------------------------------------------------------
function inspectTlsCert(host: string, port = 443, servername?: string): Promise<Record<string, any>> {
  return new Promise((resolve) => {
    const timeoutMs = 4500;
    let settled = false;

    const socket = tls.connect(
      {
        host,
        port,
        servername: servername || host,
        rejectUnauthorized: false,
        timeout: timeoutMs,
      },
      () => {
        if (settled) return;
        settled = true;

        try {
          const cert = socket.getPeerCertificate(true);
          const cipher = socket.getCipher();
          const protocol = socket.getProtocol();

          if (!cert || Object.keys(cert).length === 0) {
            socket.destroy();
            return resolve({ valid: false, error: 'No certificate presented' });
          }

          const validFrom = cert.valid_from;
          const validTo = cert.valid_to;
          let daysRemaining = 0;
          if (validTo) {
            const expDate = new Date(validTo).getTime();
            const now = Date.now();
            daysRemaining = Math.max(0, Math.floor((expDate - now) / (1000 * 60 * 60 * 24)));
          }

          const sans: string[] = [];
          if (cert.subjectaltname) {
            cert.subjectaltname.split(',').forEach((s: string) => {
              const cleaned = s.trim().replace(/^DNS:/i, '');
              if (cleaned && !sans.includes(cleaned)) sans.push(cleaned);
            });
          }

          const info = {
            valid: daysRemaining > 0,
            subject: {
              commonName: cert.subject?.CN,
              organization: cert.subject?.O,
              organizationalUnit: cert.subject?.OU,
              country: cert.subject?.C,
              locality: cert.subject?.L,
              state: cert.subject?.ST,
            },
            issuer: {
              commonName: cert.issuer?.CN,
              organization: cert.issuer?.O,
              country: cert.issuer?.C,
            },
            validFrom,
            validTo,
            daysRemaining,
            sans,
            serialNumber: cert.serialNumber,
            fingerprintSha1: cert.fingerprint,
            fingerprintSha256: cert.fingerprint256,
            protocol: protocol || undefined,
            cipher: cipher ? `${cipher.name} (${cipher.version})` : undefined,
          };

          socket.destroy();
          resolve(info);
        } catch (e: any) {
          socket.destroy();
          resolve({ valid: false, error: e.message });
        }
      }
    );

    socket.on('timeout', () => {
      if (!settled) {
        settled = true;
        socket.destroy();
        resolve({ valid: false, error: 'TLS connection timed out' });
      }
    });

    socket.on('error', (err) => {
      if (!settled) {
        settled = true;
        socket.destroy();
        resolve({ valid: false, error: err.message });
      }
    });
  });
}

// -------------------------------------------------------------
// Port Probing (Socket Ping)
// -------------------------------------------------------------
const COMMON_PORTS = [
  { port: 21, service: 'FTP' },
  { port: 22, service: 'SSH' },
  { port: 53, service: 'DNS' },
  { port: 80, service: 'HTTP' },
  { port: 443, service: 'HTTPS' },
  { port: 3306, service: 'MySQL' },
  { port: 3389, service: 'RDP' },
  { port: 5432, service: 'PostgreSQL' },
  { port: 6379, service: 'Redis' },
  { port: 8080, service: 'HTTP-Proxy / Alt' },
  { port: 8443, service: 'HTTPS-Alt' },
];

function probeSinglePort(host: string, port: number, service: string, timeout = 900): Promise<{ port: number; service: string; open: boolean; latencyMs?: number; banner?: string }> {
  return new Promise((resolve) => {
    const startTime = Date.now();
    let settled = false;

    const socket = new net.Socket();
    socket.setTimeout(timeout);

    socket.connect(port, host, () => {
      if (settled) return;
      settled = true;
      const latencyMs = Date.now() - startTime;
      socket.destroy();
      resolve({ port, service, open: true, latencyMs });
    });

    socket.on('data', (chunk) => {
      // Banner grab if sent immediately
      const banner = chunk.toString('utf-8').trim().slice(0, 100);
      if (!settled) {
        settled = true;
        socket.destroy();
        resolve({ port, service, open: true, latencyMs: Date.now() - startTime, banner });
      }
    });

    socket.on('timeout', () => {
      if (!settled) {
        settled = true;
        socket.destroy();
        resolve({ port, service, open: false });
      }
    });

    socket.on('error', () => {
      if (!settled) {
        settled = true;
        socket.destroy();
        resolve({ port, service, open: false });
      }
    });
  });
}

async function probePorts(host: string, customPort?: number): Promise<any[]> {
  const portsToProbe = [...COMMON_PORTS];
  if (customPort && !portsToProbe.some((p) => p.port === customPort)) {
    portsToProbe.unshift({ port: customPort, service: `Custom Port ${customPort}` });
  }

  const results = await Promise.all(
    portsToProbe.map((p) => probeSinglePort(host, p.port, p.service))
  );

  return results;
}

// -------------------------------------------------------------
// HTTP / Web Response Investigation
// -------------------------------------------------------------
function evaluateSecurityHeaders(headers: Record<string, string>): { securityHeaders: any[]; score: number } {
  const checks = [
    {
      header: 'strict-transport-security',
      title: 'Strict-Transport-Security (HSTS)',
      description: 'Enforces secure HTTPS connections and prevents MITM downgrade attacks.',
      points: 20,
    },
    {
      header: 'content-security-policy',
      title: 'Content-Security-Policy (CSP)',
      description: 'Restricts script execution sources to prevent XSS and data injection.',
      points: 25,
    },
    {
      header: 'x-frame-options',
      title: 'X-Frame-Options',
      description: 'Prevents clickjacking attacks by controlling iframe embedding permissions.',
      points: 15,
    },
    {
      header: 'x-content-type-options',
      title: 'X-Content-Type-Options',
      description: 'Stops MIME-type sniffing (nosniff) to protect against script execution.',
      points: 15,
    },
    {
      header: 'referrer-policy',
      title: 'Referrer-Policy',
      description: 'Controls how much referrer information is sent with requests.',
      points: 10,
    },
    {
      header: 'permissions-policy',
      title: 'Permissions-Policy',
      description: 'Allows fine-grained control over browser features like camera, mic, geolocation.',
      points: 15,
    },
  ];

  let currentScore = 0;
  const securityHeaders = checks.map((chk) => {
    const val = headers[chk.header] || null;
    const present = Boolean(val);
    let scoreStatus: 'good' | 'warning' | 'missing' = 'missing';

    if (present) {
      scoreStatus = 'good';
      currentScore += chk.points;
    }

    return {
      header: chk.title,
      key: chk.header,
      value: val,
      present,
      score: scoreStatus,
      description: chk.description,
    };
  });

  return { securityHeaders, score: Math.min(100, Math.round(currentScore)) };
}

// Detect Technologies from Headers, Body, and Meta
function detectTechStack(headers: Record<string, string>, body: string, cookies?: string[]): any[] {
  const stack: any[] = [];

  const add = (name: string, category: any, confidence: 'High' | 'Medium', evidence: string) => {
    if (!stack.some((s) => s.name === name)) {
      stack.push({ name, category, confidence, evidence });
    }
  };

  const serverHeader = headers['server'] || '';
  if (serverHeader) {
    if (/cloudflare/i.test(serverHeader)) add('Cloudflare', 'CDN / Proxy', 'High', `Server: ${serverHeader}`);
    else if (/nginx/i.test(serverHeader)) add('Nginx', 'Web Server', 'High', `Server: ${serverHeader}`);
    else if (/apache/i.test(serverHeader)) add('Apache HTTPD', 'Web Server', 'High', `Server: ${serverHeader}`);
    else if (/caddy/i.test(serverHeader)) add('Caddy Server', 'Web Server', 'High', `Server: ${serverHeader}`);
    else if (/litespeed/i.test(serverHeader)) add('LiteSpeed', 'Web Server', 'High', `Server: ${serverHeader}`);
    else if (/microsoft-iis/i.test(serverHeader)) add('Microsoft IIS', 'Web Server', 'High', `Server: ${serverHeader}`);
    else if (/envoy/i.test(serverHeader)) add('Envoy Proxy', 'CDN / Proxy', 'High', `Server: ${serverHeader}`);
    else if (/gunicorn/i.test(serverHeader)) add('Gunicorn (Python)', 'Web Server', 'High', `Server: ${serverHeader}`);
    else if (/openresty/i.test(serverHeader)) add('OpenResty', 'Web Server', 'High', `Server: ${serverHeader}`);
    else add(serverHeader, 'Web Server', 'Medium', `Server: ${serverHeader}`);
  }

  const poweredBy = headers['x-powered-by'] || '';
  if (poweredBy) {
    if (/express/i.test(poweredBy)) add('Express (Node.js)', 'Framework', 'High', `X-Powered-By: ${poweredBy}`);
    else if (/php/i.test(poweredBy)) add(`PHP (${poweredBy})`, 'Language', 'High', `X-Powered-By: ${poweredBy}`);
    else if (/asp\.net/i.test(poweredBy)) add('ASP.NET', 'Framework', 'High', `X-Powered-By: ${poweredBy}`);
    else if (/next\.js/i.test(poweredBy)) add('Next.js', 'Framework', 'High', `X-Powered-By: ${poweredBy}`);
    else add(poweredBy, 'Framework', 'Medium', `X-Powered-By: ${poweredBy}`);
  }

  if (headers['cf-ray'] || headers['cf-cache-status']) {
    add('Cloudflare CDN / WAF', 'Security / WAF', 'High', 'CF-Ray Header present');
  }
  if (headers['x-amz-cf-id'] || headers['x-amz-cf-pop']) {
    add('Amazon CloudFront', 'CDN / Proxy', 'High', 'Amazon CloudFront Headers');
  }
  if (headers['x-vercel-id']) {
    add('Vercel Edge Network', 'CDN / Proxy', 'High', 'x-vercel-id header');
  }
  if (headers['x-fastly-request-id'] || headers['fastly-debug-digest']) {
    add('Fastly CDN', 'CDN / Proxy', 'High', 'Fastly CDN Headers');
  }
  if (headers['x-akamai-transformed']) {
    add('Akamai Edge', 'CDN / Proxy', 'High', 'Akamai Headers');
  }

  // HTML Body analysis
  if (body) {
    if (/<meta[^>]*name=["']generator["'][^>]*content=["']WordPress/i.test(body) || /wp-content|wp-includes/i.test(body)) {
      add('WordPress', 'CMS / Platform', 'High', 'WordPress HTML artifacts');
    }
    if (/<div[^>]+id=["']__next["']/i.test(body) || /_next\/static/i.test(body)) {
      add('Next.js (React)', 'Framework', 'High', 'Next.js markup structure');
    }
    if (/<div[^>]+id=["']root["']/i.test(body) && /react/i.test(body)) {
      add('React SPA', 'Framework', 'Medium', 'Root container with React bundles');
    }
    if (/data-v-[a-f0-9]{8}/i.test(body) || /vue/i.test(body)) {
      add('Vue.js', 'Framework', 'Medium', 'Scoped CSS / Vue attributes');
    }
    if (/google-analytics\.com\/analytics\.js|gtag\(|googletagmanager\.com/i.test(body)) {
      add('Google Analytics / GTM', 'Analytics / Tag', 'High', 'Google Tag scripts');
    }
    if (/tailwind/i.test(body)) {
      add('Tailwind CSS', 'Framework', 'Medium', 'Tailwind classes detected');
    }
    if (/shopify\.com|cdn\.shopify\.com/i.test(body)) {
      add('Shopify', 'CMS / Platform', 'High', 'Shopify CDN scripts');
    }
  }

  return stack;
}

// -------------------------------------------------------------
// Favicon Fetcher & Shodan Hasher
// -------------------------------------------------------------
async function fetchFaviconAndHash(targetUrl: string, htmlBody: string): Promise<any> {
  const urlObj = new URL(targetUrl);
  let faviconUrl = '';

  // 1. Try to find link tag in HTML
  const iconMatch = htmlBody.match(/<link[^>]*rel=["'](?:shortcut )?icon["'][^>]*href=["']([^"']+)["']/i);
  if (iconMatch && iconMatch[1]) {
    try {
      faviconUrl = new URL(iconMatch[1], targetUrl).href;
    } catch {
      faviconUrl = '';
    }
  }

  // 2. Default fallback: /favicon.ico
  if (!faviconUrl) {
    faviconUrl = `${urlObj.protocol}//${urlObj.host}/favicon.ico`;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(faviconUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
      },
    });
    clearTimeout(timeout);

    if (res.ok) {
      const arrayBuffer = await res.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      if (buffer.length > 0 && buffer.length < 5 * 1024 * 1024) {
        const mimeType = res.headers.get('content-type') || 'image/x-icon';
        const md5 = crypto.createHash('md5').update(buffer).digest('hex');
        const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
        const shodanMurmur3 = calculateShodanFaviconHash(buffer);
        const dataUri = `data:${mimeType};base64,${buffer.toString('base64')}`;

        return {
          found: true,
          url: faviconUrl,
          mimeType,
          sizeBytes: buffer.length,
          dataUri,
          md5,
          sha256,
          shodanMurmur3,
          shodanQuery: `http.favicon.hash:${shodanMurmur3}`,
        };
      }
    }
  } catch {
    // If specific icon failed and wasn't /favicon.ico, retry standard /favicon.ico
    if (faviconUrl !== `${urlObj.protocol}//${urlObj.host}/favicon.ico`) {
      try {
        const fallbackUrl = `${urlObj.protocol}//${urlObj.host}/favicon.ico`;
        const res = await fetch(fallbackUrl, {
          headers: { 'User-Agent': 'OSINT-Inspector/1.0' },
        });
        if (res.ok) {
          const buffer = Buffer.from(await res.arrayBuffer());
          if (buffer.length > 0) {
            const md5 = crypto.createHash('md5').update(buffer).digest('hex');
            const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
            const shodanMurmur3 = calculateShodanFaviconHash(buffer);
            return {
              found: true,
              url: fallbackUrl,
              mimeType: 'image/x-icon',
              sizeBytes: buffer.length,
              dataUri: `data:image/x-icon;base64,${buffer.toString('base64')}`,
              md5,
              sha256,
              shodanMurmur3,
              shodanQuery: `http.favicon.hash:${shodanMurmur3}`,
            };
          }
        }
      } catch {
        // Fallback failed
      }
    }
  }

  return { found: false, url: faviconUrl };
}

// -------------------------------------------------------------
// Comprehensive HTTP Fetch with Latency & Metadata
// -------------------------------------------------------------
async function probeHttp(targetUrl: string): Promise<any> {
  const startTime = Date.now();
  const redirectChain: { url: string; status: number }[] = [];

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    const res = await fetch(targetUrl, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36 OSINT-Inspector',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9,ko;q=0.8',
      },
    });
    clearTimeout(timeout);

    const responseTimeMs = Date.now() - startTime;
    const headersObj: Record<string, string> = {};
    res.headers.forEach((val, key) => {
      headersObj[key.toLowerCase()] = val;
    });

    const bodyText = await res.text();
    const contentType = res.headers.get('content-type') || 'unknown';

    // HTML Metadata Extraction
    let title = '';
    let metaDescription = '';
    let metaKeywords = '';
    const openGraph: Record<string, string> = {};

    const titleMatch = bodyText.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (titleMatch) title = titleMatch[1].trim();

    const descMatch = bodyText.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i);
    if (descMatch) metaDescription = descMatch[1].trim();

    const kwMatch = bodyText.match(/<meta[^>]*name=["']keywords["'][^>]*content=["']([^"']*)["']/i);
    if (kwMatch) metaKeywords = kwMatch[1].trim();

    const ogMatches = bodyText.matchAll(/<meta[^>]*property=["']og:([^"']+)["'][^>]*content=["']([^"']*)["']/gi);
    for (const match of ogMatches) {
      openGraph[match[1]] = match[2];
    }

    const { securityHeaders, score: securityScore } = evaluateSecurityHeaders(headersObj);

    return {
      success: true,
      url: res.url || targetUrl,
      protocol: targetUrl.startsWith('https') ? 'HTTPS' : 'HTTP',
      statusCode: res.status,
      statusText: res.statusText || `${res.status}`,
      responseTimeMs,
      httpVersion: 'HTTP/1.1 or HTTP/2',
      headers: headersObj,
      securityHeaders,
      securityScore,
      contentType,
      contentLength: bodyText.length,
      title,
      metaDescription,
      metaKeywords,
      openGraph,
      redirectChain,
      bodySnippet: bodyText.slice(0, 1500),
      rawBody: bodyText,
    };
  } catch (err: any) {
    return {
      success: false,
      url: targetUrl,
      protocol: targetUrl.startsWith('https') ? 'HTTPS' : 'HTTP',
      statusCode: 0,
      statusText: 'Connection Failed',
      responseTimeMs: Date.now() - startTime,
      httpVersion: '-',
      headers: {},
      securityHeaders: [],
      securityScore: 0,
      contentType: 'none',
      contentLength: 0,
      bodySnippet: `Request error: ${err.message}`,
      rawBody: '',
    };
  }
}

// -------------------------------------------------------------
// POST /api/recon - Main Reconnaissance Endpoint
// -------------------------------------------------------------
app.post('/api/recon', async (req, res) => {
  const queryStart = Date.now();
  const rawInput = req.body?.target;

  if (!rawInput || typeof rawInput !== 'string') {
    return res.status(400).json({ error: 'Target URL or IP is required' });
  }

  try {
    const parsed = parseTargetInput(rawInput);
    let resolvedIp = parsed.isIp ? parsed.host : '';
    let domain = parsed.isIp ? '' : parsed.host;

    // 1. DNS Resolution (if domain)
    let dnsResult: Record<string, any> = {};
    if (domain) {
      dnsResult = await resolveDns(domain);
      if (dnsResult.a && dnsResult.a.length > 0) {
        resolvedIp = dnsResult.a[0];
      } else if (dnsResult.aaaa && dnsResult.aaaa.length > 0) {
        resolvedIp = dnsResult.aaaa[0];
      }
    } else if (resolvedIp) {
      // Reverse DNS for IP
      try {
        const ptrs = await dns.reverse(resolvedIp);
        if (ptrs && ptrs.length > 0) {
          dnsResult.ptr = ptrs;
        }
      } catch {
        // PTR lookup failed
      }
    }

    if (!resolvedIp && domain) {
      // Direct Node lookup fallback
      try {
        const lookupRes = await dns.lookup(domain);
        resolvedIp = lookupRes.address;
      } catch {
        // Unresolvable domain
      }
    }

    const effectiveIp = resolvedIp || parsed.host;

    // 2. Parallel tasks: Geo/ASN, TLS cert, HTTP probe, Port probe
    const fullTargetUrl = `${parsed.protocol}://${parsed.host}${parsed.port !== 80 && parsed.port !== 443 ? `:${parsed.port}` : ''}${parsed.pathname}`;

    const [geoAsn, sslCert, httpRes, ports] = await Promise.all([
      lookupIpAsn(effectiveIp),
      parsed.protocol === 'https' || parsed.port === 443 || parsed.port === 8443
        ? inspectTlsCert(parsed.host, parsed.port, domain || undefined)
        : Promise.resolve(undefined),
      probeHttp(fullTargetUrl),
      probePorts(effectiveIp, parsed.port),
    ]);

    // Reverse PTR integration
    if (dnsResult.ptr && dnsResult.ptr.length > 0 && !geoAsn.reverseDns) {
      geoAsn.reverseDns = dnsResult.ptr.join(', ');
    }

    // 3. Favicon & Hash
    let faviconInfo: any = undefined;
    if (httpRes && httpRes.rawBody) {
      faviconInfo = await fetchFaviconAndHash(fullTargetUrl, httpRes.rawBody);
    } else {
      faviconInfo = await fetchFaviconAndHash(fullTargetUrl, '');
    }

    // 4. Technology Stack Fingerprint
    const techStack = detectTechStack(httpRes.headers || {}, httpRes.rawBody || []);

    // Remove raw body to keep payload tight
    delete httpRes.rawBody;

    const report = {
      target: {
        input: rawInput,
        domain: domain || undefined,
        ip: effectiveIp,
        port: parsed.port,
        protocol: parsed.protocol,
        fullUrl: fullTargetUrl,
        timestamp: new Date().toISOString(),
      },
      geoAsn,
      dns: dnsResult,
      http: httpRes,
      favicon: faviconInfo,
      ssl: sslCert,
      ports,
      techStack,
      queryDurationMs: Date.now() - queryStart,
    };

    return res.json(report);
  } catch (error: any) {
    console.error('Recon error:', error);
    return res.status(500).json({
      error: 'Failed to perform reconnaissance',
      details: error.message,
    });
  }
});

// -------------------------------------------------------------
// POST /api/analyze-ai - Gemini AI Security & OSINT Analyst
// -------------------------------------------------------------
app.post('/api/analyze-ai', async (req, res) => {
  const { report } = req.body;
  if (!report) {
    return res.status(400).json({ error: 'Report data is required for analysis' });
  }

  const ai = getAi();
  if (!ai) {
    // Generate intelligent structured analysis if API key is not yet configured
    const openPorts = (report.ports || []).filter((p: any) => p.open).map((p: any) => `${p.port}/${p.service}`);
    const secScore = report.http?.securityScore ?? 50;
    const days = report.ssl?.daysRemaining;

    return res.json({
      summary: `인프라 분석 결과: ${report.target?.ip} (${report.geoAsn?.asOwner || 'Unknown ASN'})에서 서비스 중입니다. HTTP 보안 헤더 점수는 ${secScore}/100점이며, ${openPorts.length}개의 포트가 활성화되어 있습니다.`,
      threatLevel: secScore < 40 ? 'Medium' : 'Low',
      riskScore: Math.max(10, 100 - secScore),
      keyFindings: [
        `ASN 소유자: ${report.geoAsn?.asOwner || '미확인'} (${report.geoAsn?.asn || 'N/A'})`,
        `활성 서비스 포트: ${openPorts.length > 0 ? openPorts.join(', ') : '표준 웹 포트'}`,
        days !== undefined ? `SSL 인증서 잔여일: ${days}일 (${days < 30 ? '갱신 권장' : '양호'})` : 'SSL 미사용 또는 확인 불가',
        `서버/프레임워크 식별: ${(report.techStack || []).map((t: any) => t.name).join(', ') || '헤더 마스킹됨'}`,
      ],
      recommendations: [
        'Content-Security-Policy (CSP) 및 HSTS 헤더를 적용하여 XSS 및 다운그레이드 공격을 예방하세요.',
        '필요하지 않은 관리 포트(SSH, DB, Redis 등)는 방화벽(ACL)으로 특정 IP만 허용하세요.',
        'Shodan 파비콘 해시 및 노출된 배너를 주기적으로 점검하여 공격 표면을 최소화하세요.',
      ],
      infrastructureInsight: `호스팅 제공자: ${report.geoAsn?.isp || report.geoAsn?.org || 'N/A'}, 위치: ${report.geoAsn?.country || 'Unknown'} ${report.geoAsn?.city || ''}. BGP 라우팅과 CDN 프록시 구성을 확인하여 실제 오리진 IP 노출 여부를 점검하는 것이 좋습니다.`,
    });
  }

  try {
    const prompt = `당신은 최고 수준의 사이버 보안 및 OSINT(공개 출처 정보) 인프라 분석 전문가입니다.
다음 수집된 타겟 인프라 및 웹 응답 정보를 면밀히 분석하여 한국어로 구조화된 보안 및 OSINT 인사이트 보고서를 작성하세요.

수집 데이터 요약:
- 타겟: ${report.target?.fullUrl} (IP: ${report.target?.ip})
- ASN / ISP: ${report.geoAsn?.asn} / ${report.geoAsn?.asOwner} (${report.geoAsn?.country})
- HTTP 상태: ${report.http?.statusCode} ${report.http?.statusText}, 지연시간: ${report.http?.responseTimeMs}ms
- 보안 헤더 점수: ${report.http?.securityScore}/100
- 감지된 기술 스택: ${(report.techStack || []).map((t: any) => t.name).join(', ')}
- SSL 인증서 잔여일: ${report.ssl?.daysRemaining ?? 'N/A'}일, 발급자: ${report.ssl?.issuer?.organization || report.ssl?.issuer?.commonName || 'N/A'}
- 열린 포트: ${(report.ports || []).filter((p: any) => p.open).map((p: any) => `${p.port}(${p.service})`).join(', ')}
- 파비콘 Shodan 해시: ${report.favicon?.shodanMurmur3 ?? 'N/A'}

JSON 형식으로만 엄격하게 응답하세요. JSON 스키마:
{
  "summary": "핵심 인프라 및 보안 상태 요약 (2~3문장)",
  "threatLevel": "Low" | "Medium" | "High" | "Informational",
  "riskScore": number (0-100),
  "keyFindings": ["발견점1", "발견점2", "발견점3", "발견점4"],
  "recommendations": ["조치권고사항1", "조치권고사항2", "조치권고사항3"],
  "infrastructureInsight": "ASN, CDN 프록시 여부, 공격 표면 및 인프라 구조 심층 분석 설명"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsedJson = JSON.parse(response.text || '{}');
    return res.json(parsedJson);
  } catch (error: any) {
    console.error('Gemini analysis error:', error);
    return res.status(500).json({ error: 'AI analysis failed', details: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// -------------------------------------------------------------
// Start Server with Vite Middleware or Static Handler
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OSINT Recon Server running on http://localhost:${PORT}`);
  });
}

startServer();
