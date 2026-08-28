import React from 'react';
import { ExternalLink, Fingerprint } from 'lucide-react';
import { RdapInfo } from '../types';

const showDate = (value?: string) => value ? new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium' }).format(new Date(value)) : '-';

export const RdapCard: React.FC<{ rdap?: RdapInfo }> = ({ rdap }) => {
  if (!rdap) return null;
  const rows = rdap.type === 'domain'
    ? [
        ['등록기관', rdap.registrar || '-'],
        ['등록인', rdap.registrant || '비공개 / 미제공'],
        ['등록일', showDate(rdap.createdAt)],
        ['갱신일', showDate(rdap.updatedAt)],
        ['만료일', showDate(rdap.expiresAt)],
      ]
    : [
        ['네트워크 핸들', rdap.handle || '-'],
        ['주소 범위', rdap.network?.startAddress && rdap.network?.endAddress ? `${rdap.network.startAddress} — ${rdap.network.endAddress}` : '-'],
        ['IP 버전', rdap.network?.ipVersion || '-'],
        ['국가 코드', rdap.network?.country || '-'],
        ['갱신일', showDate(rdap.updatedAt)],
      ];

  return (
    <section className="bg-[#D6D5D2] border border-[#141414] p-4 text-[#141414] shadow-xs">
      <div className="flex items-start justify-between gap-3 pb-3 mb-3 border-b border-[#141414]">
        <div>
          <h3 className="text-[11px] font-bold uppercase tracking-widest italic font-serif flex items-center gap-1.5">
            <Fingerprint className="w-3.5 h-3.5" /> WHOIS / RDAP 등록 정보
          </h3>
          <p className="text-xs text-[#141414]/70 font-mono mt-0.5">도메인 등록 수명주기 • 등록기관 • 네임서버 • IP 할당 범위</p>
        </div>
        {rdap.sourceUrl && <a href={rdap.sourceUrl} target="_blank" rel="noreferrer" className="shrink-0 px-2 py-1 border border-[#141414] bg-white text-[10px] font-mono font-bold flex items-center gap-1">원문 <ExternalLink className="w-3 h-3" /></a>}
      </div>
      {rdap.error ? (
        <div className="bg-white border border-[#141414] p-4 text-xs font-mono">등록 정보를 가져오지 못했습니다: {rdap.error}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-white border border-[#141414] p-3 space-y-2 text-xs font-mono">
            {rows.map(([label, value]) => <div key={label} className="flex justify-between gap-4 border-b border-[#141414]/10 pb-1"><span className="text-[#141414]/60">{label}</span><span className="font-bold text-right break-all">{value}</span></div>)}
          </div>
          <div className="bg-white border border-[#141414] p-3 text-xs font-mono">
            <div className="font-bold uppercase text-[10px] border-b border-[#141414]/20 pb-1 mb-2">상태 및 권한 네임서버</div>
            <div className="flex flex-wrap gap-1 mb-3">{rdap.status.length ? rdap.status.map((status) => <span key={status} className="px-1.5 py-0.5 bg-[#141414] text-[#E4E3E0] text-[10px]">{status}</span>) : <span className="text-[#141414]/50">상태 미제공</span>}</div>
            <div className="space-y-1">{rdap.nameservers.length ? rdap.nameservers.map((ns) => <div key={ns} className="break-all border border-[#141414]/20 bg-[#E4E3E0]/40 px-2 py-1">{ns}</div>) : <span className="text-[#141414]/50">네임서버 미제공</span>}</div>
          </div>
        </div>
      )}
    </section>
  );
};
