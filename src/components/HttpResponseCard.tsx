import React, { useState } from 'react';
import {
  Server,
  ShieldCheck,
  XCircle,
  Clock,
  Code,
  FileCode,
  Search,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { HttpResponseInfo } from '../types';
import { copyToClipboard, formatBytes } from '../utils/formatters';

interface HttpResponseCardProps {
  http: HttpResponseInfo;
}

export const HttpResponseCard: React.FC<HttpResponseCardProps> = ({ http }) => {
  const [headerFilter, setHeaderFilter] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showBody, setShowBody] = useState(false);

  const handleCopy = async (key: string, val: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const headersList = Object.entries(http.headers || {}).filter(([k, v]) => {
    if (!headerFilter) return true;
    const q = headerFilter.toLowerCase();
    return k.toLowerCase().includes(q) || String(v).toLowerCase().includes(q);
  });

  return (
    <div className="bg-[#D6D5D2] border border-[#141414] p-4 text-[#141414] shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-3 border-b border-[#141414] gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-[11px] font-bold uppercase tracking-widest italic font-serif text-[#141414] flex items-center gap-1.5">
              <span>HTTP 프로토콜 & 헤더 텔레메트리 (Header Analysis)</span>
            </h3>
            <span className="px-1.5 py-0.2 border border-[#141414] bg-[#141414] text-[#E4E3E0] font-mono text-[10px] font-bold">
              {http.statusCode} {http.statusText}
            </span>
          </div>
          <p className="text-xs text-[#141414]/70 font-mono mt-0.5">
            응답 지연시간 • 주요 보안 헤더 구성 휴리스틱 • HTML 메타 태그 핑거프린트
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-[11px] font-mono font-bold text-[#141414] bg-white px-2 py-0.5 border border-[#141414]">
            <Clock className="w-3 h-3 text-[#141414]" />
            <span>{http.responseTimeMs} ms</span>
          </div>

          <div className="px-2 py-0.5 border border-[#141414] bg-white text-[11px] font-bold font-mono text-[#141414] flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-[#16A34A]" />
            <span>헤더 구성 점수: {http.securityScore}/100</span>
          </div>
        </div>
      </div>

      {/* HTML Title & OpenGraph Preview if present */}
      {(http.title || http.metaDescription || (http.openGraph && Object.keys(http.openGraph).length > 0)) && (
        <div className="mb-3 bg-white border border-[#141414] p-3">
          <div className="text-[9px] font-mono uppercase font-bold text-[#141414]/60 tracking-wider mb-2 flex items-center justify-between border-b border-[#141414]/10 pb-1">
            <span>HTML 메타데이터 & 타이틀 (Metadata)</span>
            {http.contentType && (
              <span className="font-mono text-[#141414]/60">{http.contentType}</span>
            )}
          </div>

          {http.title && (
            <div className="mb-2">
              <span className="text-[10px] text-[#141414]/60 font-mono block mb-0.5">&lt;title&gt; 태그</span>
              <div className="text-xs font-bold text-[#141414] font-mono bg-[#E4E3E0]/50 p-1.5 border border-[#141414]/30">
                {http.title}
              </div>
            </div>
          )}

          {http.metaDescription && (
            <div className="mb-2">
              <span className="text-[10px] text-[#141414]/60 font-mono block mb-0.5">META DESCRIPTION (설명)</span>
              <p className="text-xs text-[#141414] bg-[#E4E3E0]/30 p-1.5 border border-[#141414]/20 font-mono">
                {http.metaDescription}
              </p>
            </div>
          )}

          {http.openGraph && Object.keys(http.openGraph).length > 0 && (
            <div>
              <span className="text-[10px] text-[#141414]/60 font-mono block mb-1">OPENGRAPH 태그 (OG:*)</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {Object.entries(http.openGraph).map(([k, v]) => (
                  <div key={k} className="p-1.5 bg-[#E4E3E0]/30 border border-[#141414]/20 text-[11px] font-mono">
                    <span className="font-bold text-[#D44D26]">og:{k}: </span>
                    <span className="text-[#141414] truncate inline-block max-w-[240px] align-bottom" title={v}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Security Headers Audit Grid */}
      <div className="mb-3">
        <h4 className="text-[9px] font-mono uppercase font-bold text-[#141414]/60 tracking-wider mb-2 flex items-center gap-1">
          <ShieldCheck className="w-3 h-3 text-[#141414]" />
          보안 응답 헤더 준수 진단 (Security Headers Audit)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {(http.securityHeaders || []).map((sh) => {
            const isGood = sh.score === 'good';
            const isWarning = sh.score === 'warning';
            return (
              <div
                key={sh.header}
                className="p-2.5 bg-white border border-[#141414] shadow-xs"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#141414] font-mono">{sh.header}</span>
                  {isGood ? (
                    <span className="flex items-center gap-0.5 text-[10px] font-bold font-mono text-[#16A34A] border border-[#16A34A] px-1 py-0.2 uppercase">
                      적용됨 (PASS)
                    </span>
                  ) : isWarning ? (
                    <span className="flex items-center gap-0.5 text-[10px] font-bold font-mono text-[#CA8A04] border border-[#CA8A04] px-1 py-0.2 uppercase">
                      설정 검토 (CHECK)
                    </span>
                  ) : (
                    <span className="flex items-center gap-0.5 text-[10px] font-bold font-mono text-[#DC2626] border border-[#DC2626] px-1 py-0.2 uppercase">
                      누락됨 (MISSING)
                    </span>
                  )}
                </div>

                <p className="text-[10px] text-[#141414]/70 mb-1.5 leading-snug">{sh.description}</p>

                {sh.value ? (
                  <div className="p-1 bg-[#E4E3E0]/40 text-[10px] font-mono text-[#141414] break-all border border-[#141414]/20 flex items-center justify-between">
                    <span className="truncate font-semibold" title={sh.value}>{sh.value}</span>
                    <button
                      onClick={() => handleCopy(sh.header, sh.value!)}
                      className="text-[#141414]/40 hover:text-[#141414] ml-1 shrink-0"
                      title="헤더값 복사"
                    >
                      {copiedKey === sh.header ? <Check className="w-2.5 h-2.5 text-[#16A34A]" /> : <Copy className="w-2.5 h-2.5" />}
                    </button>
                  </div>
                ) : (
                  <div className="text-[10px] font-mono text-[#141414]/40 italic">헤더 전송되지 않음</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Raw Response Headers Table */}
      <div className="bg-white border border-[#141414] overflow-hidden mb-3">
        <div className="p-2.5 border-b border-[#141414] flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#D6D5D2]/40">
          <div className="flex items-center gap-1.5">
            <Code className="w-3.5 h-3.5 text-[#141414]" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#141414]">
              HTTP 응답 헤더 원본 ({headersList.length}개)
            </span>
          </div>

          <div className="relative">
            <Search className="w-3 h-3 absolute left-2 top-2 text-[#141414]/50" />
            <input
              type="text"
              value={headerFilter}
              onChange={(e) => setHeaderFilter(e.target.value)}
              placeholder="헤더 검색 (예: server, cache)..."
              className="pl-6 pr-2 py-0.5 text-xs font-mono bg-white border border-[#141414] text-[#141414] placeholder:text-[#141414]/40 focus:outline-none w-full sm:w-60"
            />
          </div>
        </div>

        <div className="max-h-56 overflow-y-auto divide-y divide-[#141414]/10">
          {headersList.length > 0 ? (
            headersList.map(([key, val]) => (
              <div
                key={key}
                className="p-2 sm:px-3 flex flex-col sm:flex-row sm:items-center justify-between text-xs hover:bg-[#E4E3E0]/30 transition-colors gap-1 font-mono"
              >
                <span className="font-bold text-[#D44D26] shrink-0 sm:w-1/3 truncate" title={key}>
                  {key}
                </span>
                <div className="flex items-center justify-between sm:justify-end gap-1.5 sm:w-2/3 text-[#141414] break-all text-right">
                  <span className="text-left sm:text-right" title={val}>{val}</span>
                  <button
                    onClick={() => handleCopy(key, `${key}: ${val}`)}
                    className="text-[#141414]/40 hover:text-[#141414] shrink-0"
                    title="헤더 복사"
                  >
                    {copiedKey === key ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-4 text-center text-xs text-[#141414]/50 font-mono uppercase">
              일치하는 헤더가 없습니다
            </div>
          )}
        </div>
      </div>

      {/* HTML Response Body Preview Toggle */}
      {http.bodySnippet && (
        <div className="bg-white border border-[#141414] p-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowBody(!showBody)}
              className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#141414] uppercase hover:underline"
            >
              <FileCode className="w-3.5 h-3.5 text-[#141414]" />
              <span>HTML 바디 페이로드 미리보기 ({formatBytes(http.contentLength)})</span>
              {showBody ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showBody && (
              <button
                onClick={() => handleCopy('body', http.bodySnippet || '')}
                className="px-2 py-0.5 bg-[#141414] text-[#E4E3E0] text-[10px] font-mono uppercase font-bold flex items-center gap-1"
                title="본문 복사"
              >
                {copiedKey === 'body' ? <Check className="w-2.5 h-2.5 text-[#16A34A]" /> : <Copy className="w-2.5 h-2.5" />}
                <span>스니펫 복사</span>
              </button>
            )}
          </div>

          {showBody && (
            <div className="mt-2">
              <pre className="p-3 bg-[#141414] text-[#8CFF91] text-xs font-mono overflow-x-auto max-h-56 leading-relaxed border border-[#141414]">
                {http.bodySnippet}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
