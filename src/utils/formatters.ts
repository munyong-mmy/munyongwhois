export const LGUPLUS_ASNS = new Set([
  '17858',
  '10059',
  '9316',
  '9950',
  '17853',
  '3786',
  '4753',
  '9688',
  '17610',
]);

export function isLgUplusAsn(asnStr?: string): boolean {
  if (!asnStr) return false;
  const num = String(asnStr).replace(/[^0-9]/g, '');
  return LGUPLUS_ASNS.has(num);
}

export function formatAsnOwner(asn?: string, owner?: string): string {
  if (asn && isLgUplusAsn(asn)) {
    return 'LGuplus';
  }
  return owner || '-';
}

export function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
  } else {
    // Fallback
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return Promise.resolve(true);
    } catch {
      document.body.removeChild(textArea);
      return Promise.resolve(false);
    }
  }
}

export function getCountryFlag(countryCode?: string): string {
  if (!countryCode || countryCode.length !== 2) return '🌐';
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function generateMarkdownReport(report: any): string {
  const t = report.target;
  const g = report.geoAsn;
  const h = report.http;
  const s = report.ssl;
  const f = report.favicon;
  const r = report.rdap;

  const resolvedOwner = formatAsnOwner(g?.asn, g?.asOwner);
  const resolvedIsp = g?.asn && isLgUplusAsn(g.asn) ? 'LGuplus' : g?.isp || 'N/A';
  const resolvedOrg = g?.asn && isLgUplusAsn(g.asn) ? 'LGuplus' : g?.org || 'N/A';

  return `# 🛡️ OSINT Reconnaissance Report: ${t.input}
**Generated**: ${new Date(t.timestamp).toLocaleString()}
**Target IP**: \`${t.ip}\` | **Port**: \`${t.port}\` | **Protocol**: \`${t.protocol.toUpperCase()}\`

---

## 🌐 ASN & Network Infrastructure
- **ASN**: ${g.asn || 'N/A'}
- **AS Owner**: ${resolvedOwner}
- **ISP**: ${resolvedIsp}
- **Organization**: ${resolvedOrg}
- **Location**: ${g.country || 'Unknown'} (${g.city || 'Unknown'}) [${g.latitude || 0}, ${g.longitude || 0}]
- **Reverse DNS (PTR)**: ${g.reverseDns || 'None'}

---

## 🪪 WHOIS / RDAP Registration
- **Query Type**: ${r?.type || 'N/A'}
- **Handle**: ${r?.handle || 'N/A'}
- **Registrar**: ${r?.registrar || 'N/A'}
- **Registrant**: ${r?.registrant || 'Private or unavailable'}
- **Registered**: ${r?.createdAt || 'N/A'}
- **Updated**: ${r?.updatedAt || 'N/A'}
- **Expires**: ${r?.expiresAt || 'N/A'}
- **Nameservers**: ${(r?.nameservers || []).join(', ') || 'N/A'}

---

## 📡 HTTP / Web Response
- **Status**: \`${h.statusCode} ${h.statusText}\`
- **Response Time**: ${h.responseTimeMs} ms
- **Title**: ${h.title || 'None'}
- **Security Score**: ${h.securityScore}/100
- **Content-Type**: ${h.contentType}

### Security Headers
${(h.securityHeaders || []).map((sh: any) => `- [${sh.present ? 'x' : ' '}] **${sh.header}**: \`${sh.value || 'MISSING'}\``).join('\n')}

---

## 🎨 Favicon & Shodan Hash
- **Shodan Murmur3 Hash**: \`${f?.shodanMurmur3 ?? 'N/A'}\`
- **Shodan Query**: \`${f?.shodanQuery ?? 'N/A'}\`
- **MD5**: \`${f?.md5 ?? 'N/A'}\`
- **SHA256**: \`${f?.sha256 ?? 'N/A'}\`

---

## 🔒 SSL / TLS Certificate
- **Valid**: ${s?.valid ? '✅ Yes' : '❌ No'}
- **Issuer**: ${s?.issuer?.organization || s?.issuer?.commonName || 'N/A'}
- **Subject**: ${s?.subject?.commonName || 'N/A'}
- **Days Remaining**: ${s?.daysRemaining ?? 'N/A'} days
- **SANs**: ${(s?.sans || []).slice(0, 10).join(', ')}

---

## 🔌 Open Ports
${(report.ports || []).filter((p: any) => p.open).map((p: any) => `- Port **${p.port}** (${p.service}): OPEN (${p.latencyMs}ms)`).join('\n') || '- No probed ports open'}

> Port results are TCP connection observations. CDNs, proxies, and honeypots can accept connections on behalf of an origin and may create false positives.

---

## 🛠️ Detected Tech Stack
${(report.techStack || []).map((tech: any) => `- **${tech.name}** (${tech.category}) - *${tech.evidence}*`).join('\n') || '- None detected'}

---

## Methodology Notes
- GeoIP is an approximate registration/location signal, not a physical server location.
- The security-header score is a configuration heuristic, not an overall vulnerability or threat score.
- HTTP response bodies and favicons are size-limited during collection.
`;
}
