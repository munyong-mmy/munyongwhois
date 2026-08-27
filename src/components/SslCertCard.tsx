import React, { useState } from 'react';
import {
  Lock,
  ShieldCheck,
  Calendar,
  Key,
  Copy,
  Check,
  Search,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { SslCertInfo } from '../types';
import { copyToClipboard } from '../utils/formatters';

interface SslCertCardProps {
  ssl?: SslCertInfo;
  domain?: string;
}

export const SslCertCard: React.FC<SslCertCardProps> = ({ ssl, domain }) => {
  const [sanFilter, setSanFilter] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, val: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  if (!ssl) {
    return (
      <div className="bg-[#D6D5D2] border border-[#141414] p-4 text-[#141414] shadow-xs">
        <div className="flex items-center gap-2 pb-3 mb-3 border-b border-[#141414]">
          <h3 className="text-[11px] font-bold uppercase tracking-widest italic font-serif text-[#141414] flex items-center gap-1.5">
            <span>SSL / TLS 보안 인증서 텔레메트리</span>
          </h3>
        </div>

        <div className="p-6 text-center bg-white border border-[#141414]">
          <ShieldAlert className="w-8 h-8 text-[#141414]/40 mx-auto mb-2" />
          <p className="text-xs font-bold font-mono text-[#141414] uppercase">활성화된 TLS 인증서가 없습니다</p>
          <p className="text-[11px] text-[#141414]/60 font-mono mt-0.5">평문 HTTP 통신만 지원하거나 포트 443에서 TLS 소켓 핸드셰이크가 거부되었습니다.</p>
        </div>
      </div>
    );
  }

  const sansList = (ssl.sans || []).filter((san) => {
    if (!sanFilter) return true;
    return san.toLowerCase().includes(sanFilter.toLowerCase());
  });

  const daysRemaining = ssl.daysRemaining ?? 0;
  const isExpiringSoon = daysRemaining <= 30;

  return (
    <div className="bg-[#D6D5D2] border border-[#141414] p-4 text-[#141414] shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-3 border-b border-[#141414] gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-[11px] font-bold uppercase tracking-widest italic font-serif text-[#141414] flex items-center gap-1.5">
              <span>SSL / TLS X.509 보안 인증서 감사</span>
            </h3>
            <span
              className={`px-1.5 py-0.2 border text-[10px] font-mono font-bold uppercase ${
                ssl.valid
                  ? 'border-[#16A34A] bg-[#16A34A] text-[#E4E3E0]'
                  : 'border-[#DC2626] bg-[#DC2626] text-[#E4E3E0]'
              }`}
            >
              {ssl.valid ? '기간·호스트명 유효' : '인증서 검증 필요'}
            </span>
          </div>
          <p className="text-xs text-[#141414]/70 font-mono mt-0.5">
            X.509 소유자 & 발급기관(CA) • 서브도메인(SAN) 목록 • 유효기간 카운터 • 암호화 스위트
          </p>
        </div>

        {domain && (
          <a
            href={`https://crt.sh/?q=${domain}`}
            target="_blank"
            rel="noreferrer"
            className="px-2.5 py-1 border border-[#141414] bg-white hover:bg-[#E4E3E0] text-[11px] font-mono font-bold text-[#141414] flex items-center gap-1.5 transition-colors uppercase self-start sm:self-auto"
          >
            <span>CRT.SH 인증서 투명성 로그</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        )}
      </div>

      {ssl.validationError && (
        <div className="mb-3 border border-[#DC2626] bg-white p-2 text-[11px] font-mono text-[#DC2626]">
          호스트명 검증 실패: {ssl.validationError}
        </div>
      )}

      {/* Expiry Banner */}
      <div className="bg-white border border-[#141414] p-3 mb-3 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center space-x-2.5">
          <div className={`p-2 border border-[#141414] ${isExpiringSoon ? 'bg-[#CA8A04] text-white' : 'bg-[#141414] text-[#E4E3E0]'}`}>
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[9px] font-mono uppercase font-bold text-[#141414]/60">인증서 만료까지 잔여일</div>
            <div className="text-base font-black text-[#141414] font-mono flex items-center gap-2">
              <span className={isExpiringSoon ? 'text-[#CA8A04]' : 'text-[#16A34A]'}>
                {daysRemaining}일 남음
              </span>
              <span className="text-[10px] text-[#141414]/60 font-mono font-normal">
                ({ssl.validFrom ? new Date(ssl.validFrom).toLocaleDateString() : '-'} ~ {ssl.validTo ? new Date(ssl.validTo).toLocaleDateString() : '-'})
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {ssl.protocol && (
            <div className="px-2 py-0.5 bg-[#E4E3E0]/40 border border-[#141414]/30">
              <span className="text-[#141414]/60">프로토콜: </span>
              <span className="font-bold text-[#141414]">{ssl.protocol}</span>
            </div>
          )}
          {ssl.cipher && (
            <div className="px-2 py-0.5 bg-[#E4E3E0]/40 border border-[#141414]/30 truncate max-w-xs" title={ssl.cipher}>
              <span className="text-[#141414]/60">암호화 스위트: </span>
              <span className="font-bold text-[#141414]">{ssl.cipher}</span>
            </div>
          )}
        </div>
      </div>

      {/* Grid: Subject vs Issuer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        {/* Subject */}
        <div className="bg-white border border-[#141414] p-3 shadow-xs">
          <h4 className="text-[9px] font-mono uppercase font-bold text-[#141414]/60 tracking-wider mb-2 flex items-center gap-1 border-b border-[#141414]/20 pb-1">
            <Key className="w-3 h-3 text-[#141414]" />
            인증서 소유자 (SUBJECT)
          </h4>

          <div className="space-y-1.5 text-xs font-mono">
            <div className="flex items-center justify-between py-0.5 border-b border-[#141414]/10">
              <span className="text-[#141414]/60">도메인 식별자 (CN):</span>
              <span className="font-bold text-[#D44D26] text-right truncate max-w-[200px]" title={ssl.subject?.commonName}>
                {ssl.subject?.commonName || '-'}
              </span>
            </div>
            <div className="flex items-center justify-between py-0.5 border-b border-[#141414]/10">
              <span className="text-[#141414]/60">소유 조직 (O):</span>
              <span className="font-bold text-[#141414] text-right truncate max-w-[200px]" title={ssl.subject?.organization}>
                {ssl.subject?.organization || '-'}
              </span>
            </div>
            <div className="flex items-center justify-between py-0.5 border-b border-[#141414]/10">
              <span className="text-[#141414]/60">소속 부서 (OU):</span>
              <span className="text-[#141414] text-right truncate max-w-[200px]">
                {ssl.subject?.organizationalUnit || '-'}
              </span>
            </div>
            <div className="flex items-center justify-between py-0.5">
              <span className="text-[#141414]/60">국가 / 지역:</span>
              <span className="text-[#141414] font-semibold">
                {ssl.subject?.country || '-'} {ssl.subject?.state ? `(${ssl.subject.state})` : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Issuer */}
        <div className="bg-white border border-[#141414] p-3 shadow-xs">
          <h4 className="text-[9px] font-mono uppercase font-bold text-[#141414]/60 tracking-wider mb-2 flex items-center gap-1 border-b border-[#141414]/20 pb-1">
            <ShieldCheck className="w-3 h-3 text-[#141414]" />
            발급 인증기관 (ISSUER CA)
          </h4>

          <div className="space-y-1.5 text-xs font-mono">
            <div className="flex items-center justify-between py-0.5 border-b border-[#141414]/10">
              <span className="text-[#141414]/60">발급기관명:</span>
              <span className="font-bold text-[#141414] text-right truncate max-w-[200px]" title={ssl.issuer?.organization}>
                {ssl.issuer?.organization || '-'}
              </span>
            </div>
            <div className="flex items-center justify-between py-0.5 border-b border-[#141414]/10">
              <span className="text-[#141414]/60">발급기관 CN:</span>
              <span className="font-bold text-[#141414] text-right truncate max-w-[200px]" title={ssl.issuer?.commonName}>
                {ssl.issuer?.commonName || '-'}
              </span>
            </div>
            <div className="flex items-center justify-between py-0.5 border-b border-[#141414]/10">
              <span className="text-[#141414]/60">발급 국가:</span>
              <span className="text-[#141414] font-semibold">{ssl.issuer?.country || '-'}</span>
            </div>
            <div className="flex items-center justify-between py-0.5">
              <span className="text-[#141414]/60">인증서 시리얼:</span>
              <span className="font-mono text-[#141414]/70 text-right truncate max-w-[180px]" title={ssl.serialNumber}>
                {ssl.serialNumber || '-'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SANs (Subject Alternative Names) */}
      {ssl.sans && ssl.sans.length > 0 && (
        <div className="bg-white border border-[#141414] overflow-hidden mb-3">
          <div className="p-2.5 border-b border-[#141414] flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#D6D5D2]/40">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#141414]">
              추가 등록 도메인 (SANs) ({ssl.sans.length}개)
            </span>

            <div className="relative">
              <Search className="w-3 h-3 absolute left-2 top-2 text-[#141414]/50" />
              <input
                type="text"
                value={sanFilter}
                onChange={(e) => setSanFilter(e.target.value)}
                placeholder="SAN 서브도메인 검색..."
                className="pl-6 pr-2 py-0.5 text-xs font-mono bg-white border border-[#141414] text-[#141414] placeholder:text-[#141414]/40 focus:outline-none w-full sm:w-52"
              />
            </div>
          </div>

          <div className="p-3 max-h-40 overflow-y-auto">
            <div className="flex flex-wrap gap-1">
              {sansList.map((san) => {
                const isWildcard = san.startsWith('*.');
                return (
                  <span
                    key={san}
                    className={`px-1.5 py-0.5 text-[11px] font-mono border flex items-center gap-1 ${
                      isWildcard
                        ? 'bg-[#141414] text-[#E4E3E0] border-[#141414]'
                        : 'bg-[#E4E3E0]/40 text-[#141414] border-[#141414]/30'
                    }`}
                  >
                    <span>{san}</span>
                    <button
                      onClick={() => handleCopy('san', san)}
                      className="text-[#141414]/50 hover:text-[#141414] ml-0.5"
                      title="도메인 복사"
                    >
                      {copiedKey === 'san' ? <Check className="w-2.5 h-2.5 text-[#16A34A]" /> : <Copy className="w-2.5 h-2.5" />}
                    </button>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Fingerprints */}
      <div className="bg-white border border-[#141414] p-3 space-y-1.5 font-mono">
        <h4 className="text-[9px] uppercase font-bold text-[#141414]/60 tracking-wider border-b border-[#141414]/20 pb-1">인증서 핑거프린트 (FINGERPRINTS)</h4>
        {ssl.fingerprintSha256 && (
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#141414]/60 font-bold">SHA-256:</span>
            <span className="text-[#141414] truncate max-w-md" title={ssl.fingerprintSha256}>{ssl.fingerprintSha256}</span>
          </div>
        )}
        {ssl.fingerprintSha1 && (
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#141414]/60 font-bold">SHA-1:</span>
            <span className="text-[#141414] truncate max-w-md" title={ssl.fingerprintSha1}>{ssl.fingerprintSha1}</span>
          </div>
        )}
      </div>
    </div>
  );
};
