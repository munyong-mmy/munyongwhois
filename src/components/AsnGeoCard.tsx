import React, { useState } from 'react';
import { Radio, MapPin, Network, Copy, Check, ExternalLink, Compass } from 'lucide-react';
import { AsnGeoInfo } from '../types';
import { getCountryFlag, copyToClipboard, formatAsnOwner, isLgUplusAsn } from '../utils/formatters';

interface AsnGeoCardProps {
  geoAsn: AsnGeoInfo;
  ip: string;
}

export const AsnGeoCard: React.FC<AsnGeoCardProps> = ({ geoAsn, ip }) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = async (field: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    }
  };

  const asnNumberOnly = geoAsn.asn ? geoAsn.asn.replace(/^AS/i, '') : '';
  const resolvedOwner = formatAsnOwner(geoAsn.asn, geoAsn.asOwner);
  const resolvedIsp = geoAsn.asn && isLgUplusAsn(geoAsn.asn) ? 'LGuplus' : geoAsn.isp || '-';
  const resolvedOrg = geoAsn.asn && isLgUplusAsn(geoAsn.asn) ? 'LGuplus' : geoAsn.org || '-';

  return (
    <div className="bg-[#D6D5D2] border border-[#141414] p-4 text-[#141414] shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-3 border-b border-[#141414] gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-[11px] font-bold uppercase tracking-widest italic font-serif text-[#141414] flex items-center gap-1.5">
              <span>ASN & BGP 라우팅 및 지리 인프라 (GeoIP)</span>
            </h3>
            <span className="px-1.5 py-0.2 border border-[#141414] bg-[#141414] text-[#E4E3E0] font-mono text-[10px] font-bold">
              {geoAsn.asn || 'ASN'}
            </span>
          </div>
          <p className="text-xs text-[#141414]/70 font-mono mt-0.5">
            BGP 프리픽스 라우팅 • 자율시스템(AS) 소유 조직 • 위치 좌표 & 역방향 DNS (PTR)
          </p>
        </div>

        {geoAsn.asn && (
          <div className="flex items-center gap-1.5">
            <a
              href={`https://bgp.he.net/${geoAsn.asn}`}
              target="_blank"
              rel="noreferrer"
              className="px-2 py-0.5 border border-[#141414] bg-white hover:bg-[#E4E3E0] text-[10px] font-mono font-bold text-[#141414] flex items-center gap-1 transition-colors uppercase"
            >
              <span>BGP.he.net 조회</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
            <a
              href={`https://bgpview.io/asn/${asnNumberOnly}`}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex px-2 py-0.5 border border-[#141414] bg-white hover:bg-[#E4E3E0] text-[10px] font-mono font-bold text-[#141414] items-center gap-1 transition-colors uppercase"
            >
              <span>BGPView</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
        )}
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Left Column: ASN & Routing */}
        <div className="bg-white border border-[#141414] p-3 shadow-xs">
          <h4 className="text-[9px] font-mono uppercase font-bold text-[#141414]/60 tracking-wider mb-2.5 flex items-center gap-1 border-b border-[#141414]/20 pb-1">
            <Network className="w-3 h-3 text-[#141414]" />
            BGP 라우팅 & 자율시스템 (AS Routing)
          </h4>

          <div className="space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between py-0.5 border-b border-[#141414]/10">
              <span className="text-[#141414]/60">ASN 번호:</span>
              <div className="flex items-center gap-1 font-bold text-[#D44D26]">
                <span>{geoAsn.asn || '미지정 (UNASSIGNED)'}</span>
                {geoAsn.asn && (
                  <button
                    onClick={() => handleCopy('asn', geoAsn.asn!)}
                    className="text-[#141414]/40 hover:text-[#141414]"
                    title="ASN 복사"
                  >
                    {copiedField === 'asn' ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between py-0.5 border-b border-[#141414]/10">
              <span className="text-[#141414]/60">AS 소유자:</span>
              <div className="flex items-center gap-1 font-bold text-[#141414] text-right max-w-[220px] truncate" title={resolvedOwner}>
                <span>{resolvedOwner}</span>
                {resolvedOwner !== '-' && (
                  <button
                    onClick={() => handleCopy('owner', resolvedOwner)}
                    className="text-[#141414]/40 hover:text-[#141414]"
                    title="소유자 복사"
                  >
                    {copiedField === 'owner' ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between py-0.5 border-b border-[#141414]/10">
              <span className="text-[#141414]/60">ISP 통신사:</span>
              <span className="font-semibold text-[#141414] text-right max-w-[220px] truncate" title={resolvedIsp}>
                {resolvedIsp}
              </span>
            </div>

            <div className="flex items-center justify-between py-0.5 border-b border-[#141414]/10">
              <span className="text-[#141414]/60">소속 기관/조직:</span>
              <span className="font-semibold text-[#141414] text-right max-w-[220px] truncate" title={resolvedOrg}>
                {resolvedOrg}
              </span>
            </div>

            {geoAsn.range && (
              <div className="flex items-center justify-between py-0.5 border-b border-[#141414]/10">
                <span className="text-[#141414]/60">CIDR 대역:</span>
                <span className="font-mono text-[#D44D26] font-bold">{geoAsn.range}</span>
              </div>
            )}

            <div className="flex items-center justify-between py-0.5">
              <span className="text-[#141414]/60">역방향 DNS (PTR):</span>
              <div className="flex items-center gap-1 font-mono text-[#141414] text-right max-w-[220px] truncate" title={geoAsn.reverseDns}>
                <span className="font-semibold">{geoAsn.reverseDns || '없음'}</span>
                {geoAsn.reverseDns && (
                  <button
                    onClick={() => handleCopy('ptr', geoAsn.reverseDns!)}
                    className="text-[#141414]/40 hover:text-[#141414]"
                    title="PTR 복사"
                  >
                    {copiedField === 'ptr' ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Geolocation & Coordinates */}
        <div className="bg-white border border-[#141414] p-3 shadow-xs">
          <h4 className="text-[9px] font-mono uppercase font-bold text-[#141414]/60 tracking-wider mb-2.5 flex items-center gap-1 border-b border-[#141414]/20 pb-1">
            <Compass className="w-3 h-3 text-[#141414]" />
            지리적 위치 및 네트워크 좌표 (GeoIP)
          </h4>

          <div className="space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between py-0.5 border-b border-[#141414]/10">
              <span className="text-[#141414]/60">국가:</span>
              <div className="flex items-center gap-1.5 font-bold text-[#141414]">
                <span>{getCountryFlag(geoAsn.countryCode)}</span>
                <span>{geoAsn.country || '알 수 없음'}</span>
                {geoAsn.countryCode && (
                  <span className="text-[#141414]/50">[{geoAsn.countryCode}]</span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between py-0.5 border-b border-[#141414]/10">
              <span className="text-[#141414]/60">도시 / 지역:</span>
              <span className="font-bold text-[#141414]">
                {geoAsn.city ? `${geoAsn.city}, ${geoAsn.region || ''}` : '-'}
              </span>
            </div>

            <div className="flex items-center justify-between py-0.5 border-b border-[#141414]/10">
              <span className="text-[#141414]/60">좌표 (위도, 경도):</span>
              <div className="flex items-center gap-1 font-mono text-[#141414]">
                {geoAsn.latitude !== undefined && geoAsn.longitude !== undefined ? (
                  <>
                    <span className="font-bold">
                      {geoAsn.latitude.toFixed(4)}, {geoAsn.longitude.toFixed(4)}
                    </span>
                    <a
                      href={`https://www.google.com/maps?q=${geoAsn.latitude},${geoAsn.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#141414]/50 hover:text-[#141414] ml-1"
                      title="Google 지도에서 보기"
                    >
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </>
                ) : (
                  <span className="text-[#141414]/40">-</span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between py-0.5 border-b border-[#141414]/10">
              <span className="text-[#141414]/60">타임존:</span>
              <span className="font-mono text-[#141414] font-semibold">{geoAsn.timezone || '-'}</span>
            </div>

            <div className="flex items-center justify-between py-0.5">
              <span className="text-[#141414]/60">타겟 IP:</span>
              <div className="flex items-center gap-1 font-mono font-bold text-[#141414]">
                <span>{ip}</span>
                <button
                  onClick={() => handleCopy('targetip', ip)}
                  className="text-[#141414]/40 hover:text-[#141414]"
                  title="IP 복사"
                >
                  {copiedField === 'targetip' ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
