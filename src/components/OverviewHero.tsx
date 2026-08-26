import React from 'react';
import {
  Globe,
  Server,
  Clock,
  ExternalLink,
  Copy,
  Check,
  Zap,
  MapPin,
  Lock,
  Image as ImageIcon,
  Radio,
} from 'lucide-react';
import { ReconReport } from '../types';
import { getCountryFlag, copyToClipboard, formatAsnOwner } from '../utils/formatters';

interface OverviewHeroProps {
  report: ReconReport;
}

export const OverviewHero: React.FC<OverviewHeroProps> = ({ report }) => {
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const handleCopy = async (key: string, val: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const { target, geoAsn, http, ssl, favicon, queryDurationMs } = report;
  const isHttps = target.protocol === 'https';
  const statusIs2xx = http.statusCode >= 200 && http.statusCode < 300;
  const statusIs3xx = http.statusCode >= 300 && http.statusCode < 400;
  const resolvedOwner = formatAsnOwner(geoAsn.asn, geoAsn.asOwner || geoAsn.org || geoAsn.isp);

  return (
    <div className="w-full bg-[#D6D5D2] border border-[#141414] p-4 sm:p-5 text-[#141414] shadow-sm relative">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-[#141414]">
        <div className="flex items-start gap-3">
          {favicon?.found && favicon.dataUri ? (
            <div className="w-10 h-10 bg-white border border-[#141414] p-1 flex items-center justify-center shrink-0">
              <img
                src={favicon.dataUri}
                alt="Favicon"
                className="w-7 h-7 object-contain"
              />
            </div>
          ) : (
            <div className="w-10 h-10 bg-white border border-[#141414] flex items-center justify-center text-[#141414] shrink-0 font-mono font-bold text-xs">
              <Globe className="w-5 h-5" />
            </div>
          )}

          <div>
            <div className="flex items-center flex-wrap gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-[#141414] font-mono tracking-tight">
                {target.domain || target.ip}
              </h2>
              {target.port && (
                <span className="px-1.5 py-0.2 border border-[#141414] bg-white text-xs font-mono font-bold text-[#141414]">
                  :{target.port}
                </span>
              )}
              <span
                className={`px-1.5 py-0.5 text-[10px] font-mono font-bold uppercase ${
                  isHttps
                    ? 'bg-[#141414] text-[#E4E3E0]'
                    : 'border border-[#D44D26] text-[#D44D26] bg-white'
                }`}
              >
                {target.protocol.toUpperCase()}
              </span>
            </div>

            <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mt-1 text-xs text-[#141414]/70 font-mono">
              <span className="flex items-center gap-1">
                <span className="text-[#141414]/50">IP:</span>
                <span className="text-[#141414] font-bold">{target.ip}</span>
                <button
                  onClick={() => handleCopy('ip', target.ip)}
                  className="hover:text-[#141414] text-[#141414]/50 transition-colors"
                  title="Copy IP"
                >
                  {copiedKey === 'ip' ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                </button>
              </span>

              {target.domain && (
                <span className="flex items-center gap-1">
                  <span className="text-[#141414]/50">URL:</span>
                  <a
                    href={target.fullUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#141414] font-semibold hover:underline flex items-center gap-0.5 max-w-[280px] sm:max-w-md truncate"
                  >
                    {target.fullUrl}
                    <ExternalLink className="w-3 h-3 shrink-0 ml-0.5" />
                  </a>
                </span>
              )}

              <span className="text-[#141414]/60 flex items-center gap-1">
                <Zap className="w-3 h-3 text-[#D44D26]" />
                지연시간 (RTT): {queryDurationMs}ms
              </span>
            </div>
          </div>
        </div>

        {/* Quick OSINT Links */}
        <div className="flex items-center flex-wrap gap-1.5">
          <a
            href={`https://www.shodan.io/host/${target.ip}`}
            target="_blank"
            rel="noreferrer"
            className="px-2 py-1 border border-[#141414] bg-white hover:bg-[#E4E3E0] text-[11px] font-mono font-bold text-[#141414] uppercase transition-colors flex items-center gap-1"
          >
            <span>Shodan 호스트</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
          <a
            href={`https://search.censys.io/hosts/${target.ip}`}
            target="_blank"
            rel="noreferrer"
            className="px-2 py-1 border border-[#141414] bg-white hover:bg-[#E4E3E0] text-[11px] font-mono font-bold text-[#141414] uppercase transition-colors flex items-center gap-1"
          >
            <span>Censys 검색</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
          <a
            href={`https://www.virustotal.com/gui/ip-address/${target.ip}`}
            target="_blank"
            rel="noreferrer"
            className="px-2 py-1 border border-[#141414] bg-white hover:bg-[#E4E3E0] text-[11px] font-mono font-bold text-[#141414] uppercase transition-colors flex items-center gap-1"
          >
            <span>VirusTotal</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
          <a
            href={`https://www.abuseipdb.com/check/${target.ip}`}
            target="_blank"
            rel="noreferrer"
            className="px-2 py-1 border border-[#141414] bg-white hover:bg-[#E4E3E0] text-[11px] font-mono font-bold text-[#141414] uppercase transition-colors flex items-center gap-1"
          >
            <span>AbuseIPDB</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>

      {/* Grid of Key Scorecards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3 mt-4">
        {/* 1. ASN & AS Owner */}
        <div className="col-span-2 bg-white p-3 border border-[#141414] flex flex-col justify-between shadow-xs">
          <div className="text-[9px] font-mono uppercase font-bold text-[#141414]/60 tracking-wider flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Radio className="w-3 h-3 text-[#D44D26]" />
              ASN & AS 소유자
            </span>
            {geoAsn.asn && (
              <button
                onClick={() => handleCopy('asn', `${geoAsn.asn} ${resolvedOwner}`)}
                className="text-[#141414]/40 hover:text-[#141414]"
              >
                {copiedKey === 'asn' ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
              </button>
            )}
          </div>
          <div className="mt-2">
            <div className="text-sm font-bold text-[#D44D26] font-mono flex items-center gap-2">
              <span>{geoAsn.asn || 'ASN 알 수 없음'}</span>
            </div>
            <div className="text-xs text-[#141414] font-medium truncate mt-0.5" title={resolvedOwner}>
              {resolvedOwner}
            </div>
          </div>
        </div>

        {/* 2. Geolocation */}
        <div className="col-span-1 bg-white p-3 border border-[#141414] flex flex-col justify-between shadow-xs">
          <div className="text-[9px] font-mono uppercase font-bold text-[#141414]/60 tracking-wider flex items-center gap-1">
            <MapPin className="w-3 h-3 text-[#141414]" />
            위치 정보 (GEO)
          </div>
          <div className="mt-2">
            <div className="text-xs font-bold text-[#141414] flex items-center gap-1 truncate">
              <span>{getCountryFlag(geoAsn.countryCode)}</span>
              <span className="truncate">{geoAsn.country || '알 수 없음'}</span>
            </div>
            <div className="text-[11px] text-[#141414]/70 font-mono truncate mt-0.5">
              {geoAsn.city ? `${geoAsn.city}, ${geoAsn.region || ''}` : geoAsn.timezone || '-'}
            </div>
          </div>
        </div>

        {/* 3. HTTP Response */}
        <div className="col-span-1 bg-white p-3 border border-[#141414] flex flex-col justify-between shadow-xs">
          <div className="text-[9px] font-mono uppercase font-bold text-[#141414]/60 tracking-wider flex items-center gap-1">
            <Server className="w-3 h-3 text-[#141414]" />
            HTTP 응답코드
          </div>
          <div className="mt-2">
            <div className="flex items-center gap-1.5">
              <span
                className={`text-xs font-bold font-mono px-1.5 py-0.2 border ${
                  statusIs2xx
                    ? 'border-[#16A34A] text-[#16A34A] bg-[#16A34A]/10'
                    : statusIs3xx
                    ? 'border-[#CA8A04] text-[#CA8A04] bg-[#CA8A04]/10'
                    : 'border-[#DC2626] text-[#DC2626] bg-[#DC2626]/10'
                }`}
              >
                {http.statusCode || 'ERR'}
              </span>
              <span className="text-[11px] text-[#141414]/70 font-mono truncate">{http.statusText}</span>
            </div>
            <div className="text-[11px] text-[#141414]/60 font-mono mt-1 flex items-center gap-1">
              <Clock className="w-2.5 h-2.5" />
              <span>{http.responseTimeMs} ms</span>
            </div>
          </div>
        </div>

        {/* 4. SSL Validity */}
        <div className="col-span-1 bg-white p-3 border border-[#141414] flex flex-col justify-between shadow-xs">
          <div className="text-[9px] font-mono uppercase font-bold text-[#141414]/60 tracking-wider flex items-center gap-1">
            <Lock className="w-3 h-3 text-[#141414]" />
            SSL 인증서
          </div>
          <div className="mt-2">
            {ssl ? (
              <>
                <div className="text-xs font-bold font-mono text-[#16A34A] flex items-center gap-1">
                  {ssl.daysRemaining !== undefined ? (
                    <>
                      <span>{ssl.daysRemaining}일</span>
                      <span className="text-[10px] text-[#141414]/50 font-normal">유효</span>
                    </>
                  ) : (
                    '유효함'
                  )}
                </div>
                <div className="text-[10px] text-[#141414]/70 font-mono truncate mt-0.5" title={ssl.issuer?.organization || ssl.issuer?.commonName}>
                  {ssl.issuer?.organization || ssl.issuer?.commonName || 'Issuer'}
                </div>
              </>
            ) : (
              <div className="text-xs text-[#141414]/50 font-mono">인증서 없음</div>
            )}
          </div>
        </div>

        {/* 5. Favicon Shodan Hash */}
        <div className="col-span-1 bg-white p-3 border border-[#141414] flex flex-col justify-between shadow-xs">
          <div className="text-[9px] font-mono uppercase font-bold text-[#141414]/60 tracking-wider flex items-center justify-between">
            <span className="flex items-center gap-1">
              <ImageIcon className="w-3 h-3 text-[#141414]" />
              파비콘 해시
            </span>
            {favicon?.shodanMurmur3 !== undefined && (
              <button
                onClick={() => handleCopy('favhash', String(favicon.shodanMurmur3))}
                className="text-[#141414]/40 hover:text-[#141414]"
                title="Shodan 파비콘 해시 복사"
              >
                {copiedKey === 'favhash' ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
              </button>
            )}
          </div>
          <div className="mt-2">
            {favicon?.shodanMurmur3 !== undefined ? (
              <>
                <div className="text-xs font-bold font-mono text-[#141414] truncate" title={String(favicon.shodanMurmur3)}>
                  {favicon.shodanMurmur3}
                </div>
                <a
                  href={`https://www.shodan.io/search?query=http.favicon.hash%3A${favicon.shodanMurmur3}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[10px] font-mono text-[#D44D26] hover:underline flex items-center gap-0.5 mt-0.5 font-bold"
                >
                  <span>SHODAN 검색</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </>
            ) : (
              <div className="text-xs text-[#141414]/50 font-mono">해시 없음</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
