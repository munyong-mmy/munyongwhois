import React, { useState } from 'react';
import { Network, Mail, Shield, Server, FileText, Copy, Check } from 'lucide-react';
import { DnsRecordResult } from '../types';
import { copyToClipboard } from '../utils/formatters';

interface DnsRecordsCardProps {
  dns: DnsRecordResult;
  domain?: string;
}

export const DnsRecordsCard: React.FC<DnsRecordsCardProps> = ({ dns, domain }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, val: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const hasAnyRecord = Boolean(
    (dns.a && dns.a.length > 0) ||
      (dns.aaaa && dns.aaaa.length > 0) ||
      (dns.mx && dns.mx.length > 0) ||
      (dns.txt && dns.txt.length > 0) ||
      (dns.ns && dns.ns.length > 0) ||
      (dns.cname && dns.cname.length > 0) ||
      dns.soa ||
      (dns.ptr && dns.ptr.length > 0)
  );

  return (
    <div className="bg-[#D6D5D2] border border-[#141414] p-4 text-[#141414] shadow-xs">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#141414]">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-[11px] font-bold uppercase tracking-widest italic font-serif text-[#141414] flex items-center gap-1.5">
              <span>DNS 존 레코드 및 네임서버 텔레메트리 (DNS Zone)</span>
            </h3>
            {domain && (
              <span className="px-1.5 py-0.2 border border-[#141414] bg-[#141414] text-[#E4E3E0] font-mono text-[10px] font-bold">
                {domain}
              </span>
            )}
          </div>
          <p className="text-xs text-[#141414]/70 font-mono mt-0.5">
            A, AAAA, MX(메일서버), TXT(SPF / DMARC 메일보안 검증), NS(네임서버), SOA 레코드
          </p>
        </div>
      </div>

      {!hasAnyRecord ? (
        <div className="p-6 text-center bg-white border border-[#141414]">
          <Network className="w-8 h-8 text-[#141414]/40 mx-auto mb-2" />
          <p className="text-xs font-bold font-mono text-[#141414] uppercase">조회된 DNS 레코드가 없습니다</p>
          <p className="text-[11px] text-[#141414]/60 font-mono mt-0.5">IP 주소 타겟이거나 역방향 PTR 레코드 또는 DNS 응답이 없습니다.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* A Records */}
          {dns.a && dns.a.length > 0 && (
            <div className="bg-white border border-[#141414] p-3 shadow-xs">
              <div className="flex items-center justify-between mb-2 border-b border-[#141414]/20 pb-1">
                <span className="text-[10px] font-bold font-mono text-[#141414] uppercase">A 레코드 (IPv4)</span>
                <span className="text-[9px] text-[#141414]/60 font-mono font-bold">{dns.a.length}개 항목</span>
              </div>
              <div className="space-y-1">
                {dns.a.map((ip) => (
                  <div key={ip} className="flex items-center justify-between p-1.5 bg-[#E4E3E0]/30 text-xs font-mono text-[#141414] border border-[#141414]/20">
                    <span className="font-bold">{ip}</span>
                    <button onClick={() => handleCopy('a-' + ip, ip)} className="text-[#141414]/50 hover:text-[#141414]" title="복사">
                      {copiedKey === 'a-' + ip ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AAAA Records */}
          {dns.aaaa && dns.aaaa.length > 0 && (
            <div className="bg-white border border-[#141414] p-3 shadow-xs">
              <div className="flex items-center justify-between mb-2 border-b border-[#141414]/20 pb-1">
                <span className="text-[10px] font-bold font-mono text-[#141414] uppercase">AAAA 레코드 (IPv6)</span>
                <span className="text-[9px] text-[#141414]/60 font-mono font-bold">{dns.aaaa.length}개 항목</span>
              </div>
              <div className="space-y-1">
                {dns.aaaa.map((ip) => (
                  <div key={ip} className="flex items-center justify-between p-1.5 bg-[#E4E3E0]/30 text-xs font-mono text-[#141414] border border-[#141414]/20">
                    <span className="truncate max-w-[240px] font-bold" title={ip}>{ip}</span>
                    <button onClick={() => handleCopy('aaaa-' + ip, ip)} className="text-[#141414]/50 hover:text-[#141414]" title="복사">
                      {copiedKey === 'aaaa-' + ip ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MX Records */}
          {dns.mx && dns.mx.length > 0 && (
            <div className="bg-white border border-[#141414] p-3 shadow-xs">
              <div className="flex items-center justify-between mb-2 border-b border-[#141414]/20 pb-1">
                <span className="text-[10px] font-bold font-mono text-[#141414] flex items-center gap-1 uppercase">
                  <Mail className="w-3 h-3 text-[#141414]" />
                  MX 메일 교환 서버 (Mail Exchangers)
                </span>
                <span className="text-[9px] text-[#141414]/60 font-mono font-bold">{dns.mx.length}개 서버</span>
              </div>
              <div className="space-y-1">
                {dns.mx.map((mx, idx) => (
                  <div key={idx} className="flex items-center justify-between p-1.5 bg-[#E4E3E0]/30 text-xs font-mono text-[#141414] border border-[#141414]/20">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="px-1 py-0.2 bg-[#141414] text-[#E4E3E0] text-[9px] font-bold">
                        우선순위 {mx.priority}
                      </span>
                      <span className="truncate font-semibold" title={mx.exchange}>{mx.exchange}</span>
                    </div>
                    <button onClick={() => handleCopy('mx-' + idx, mx.exchange)} className="text-[#141414]/50 hover:text-[#141414] ml-1" title="복사">
                      {copiedKey === 'mx-' + idx ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NS Records */}
          {dns.ns && dns.ns.length > 0 && (
            <div className="bg-white border border-[#141414] p-3 shadow-xs">
              <div className="flex items-center justify-between mb-2 border-b border-[#141414]/20 pb-1">
                <span className="text-[10px] font-bold font-mono text-[#141414] flex items-center gap-1 uppercase">
                  <Server className="w-3 h-3 text-[#141414]" />
                  NS 권한 네임서버 (Authoritative Nameservers)
                </span>
                <span className="text-[9px] text-[#141414]/60 font-mono font-bold">{dns.ns.length}개 서버</span>
              </div>
              <div className="space-y-1">
                {dns.ns.map((ns, idx) => (
                  <div key={idx} className="flex items-center justify-between p-1.5 bg-[#E4E3E0]/30 text-xs font-mono text-[#141414] border border-[#141414]/20">
                    <span className="truncate font-semibold" title={ns}>{ns}</span>
                    <button onClick={() => handleCopy('ns-' + idx, ns)} className="text-[#141414]/50 hover:text-[#141414]" title="복사">
                      {copiedKey === 'ns-' + idx ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TXT Records (Full width) */}
          {dns.txt && dns.txt.length > 0 && (
            <div className="col-span-1 md:col-span-2 bg-white border border-[#141414] p-3 shadow-xs">
              <div className="flex items-center justify-between mb-2 border-b border-[#141414]/20 pb-1">
                <span className="text-[10px] font-bold font-mono text-[#141414] flex items-center gap-1 uppercase">
                  <FileText className="w-3 h-3 text-[#141414]" />
                  TXT 레코드 (SPF / DMARC / 도메인 인증 키) ({dns.txt.length}개)
                </span>
              </div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {dns.txt.map((txtArr, idx) => {
                  const val = txtArr.join('');
                  const isSpf = val.startsWith('v=spf1');
                  const isDmarc = val.startsWith('v=DMARC1');
                  return (
                    <div
                      key={idx}
                      className="p-2 border text-xs font-mono break-all flex items-start justify-between gap-2 bg-[#E4E3E0]/30 border-[#141414]/20 text-[#141414]"
                    >
                      <div>
                        {isSpf && <span className="inline-block text-[9px] font-bold px-1 py-0.2 bg-[#D44D26] text-white mr-1.5 mb-0.5">SPF</span>}
                        {isDmarc && <span className="inline-block text-[9px] font-bold px-1 py-0.2 bg-[#141414] text-[#E4E3E0] mr-1.5 mb-0.5">DMARC</span>}
                        <span className="font-mono">{val}</span>
                      </div>
                      <button
                        onClick={() => handleCopy('txt-' + idx, val)}
                        className="text-[#141414]/50 hover:text-[#141414] shrink-0 mt-0.5"
                        title="복사"
                      >
                        {copiedKey === 'txt-' + idx ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SOA Record */}
          {dns.soa && (
            <div className="col-span-1 md:col-span-2 bg-white border border-[#141414] p-3 text-xs font-mono shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#141414]/70 block mb-2 border-b border-[#141414]/20 pb-1">
                SOA 레코드 (START OF AUTHORITY)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-1.5 bg-[#E4E3E0]/40 border border-[#141414]/20">
                  <span className="text-[9px] uppercase font-bold text-[#141414]/60 block">주 네임서버 (PRIMARY NS):</span>
                  <span className="text-[#141414] font-bold truncate block">{dns.soa.nsname}</span>
                </div>
                <div className="p-1.5 bg-[#E4E3E0]/40 border border-[#141414]/20">
                  <span className="text-[9px] uppercase font-bold text-[#141414]/60 block">관리자 (HOSTMASTER):</span>
                  <span className="text-[#141414] truncate block">{dns.soa.hostmaster}</span>
                </div>
                <div className="p-1.5 bg-[#E4E3E0]/40 border border-[#141414]/20">
                  <span className="text-[9px] uppercase font-bold text-[#141414]/60 block">시리얼 번호 (SERIAL):</span>
                  <span className="text-[#141414] font-bold">{dns.soa.serial}</span>
                </div>
                <div className="p-1.5 bg-[#E4E3E0]/40 border border-[#141414]/20">
                  <span className="text-[9px] uppercase font-bold text-[#141414]/60 block">최소 TTL:</span>
                  <span className="text-[#141414] font-bold">{dns.soa.minttl}초</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
