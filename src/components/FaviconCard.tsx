import React, { useState } from 'react';
import {
  Image as ImageIcon,
  Hash,
  Search,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import { FaviconInfo } from '../types';
import { copyToClipboard, formatBytes } from '../utils/formatters';

interface FaviconCardProps {
  favicon?: FaviconInfo;
}

export const FaviconCard: React.FC<FaviconCardProps> = ({ favicon }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [bgMode, setBgMode] = useState<'dark' | 'light' | 'grid'>('light');

  const handleCopy = async (key: string, val: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  if (!favicon || !favicon.found) {
    return (
      <div className="bg-[#D6D5D2] border border-[#141414] p-4 text-[#141414] shadow-xs">
        <div className="flex items-center gap-2 pb-3 mb-3 border-b border-[#141414]">
          <h3 className="text-[11px] font-bold uppercase tracking-widest italic font-serif text-[#141414] flex items-center gap-1.5">
            <span>파비콘(Favicon) 바이너리 & Shodan OSINT 정찰</span>
          </h3>
        </div>

        <div className="p-6 text-center bg-white border border-[#141414]">
          <ImageIcon className="w-8 h-8 text-[#141414]/40 mx-auto mb-2" />
          <p className="text-xs font-bold font-mono text-[#141414] uppercase">파비콘을 발견하지 못했습니다 (NO FAVICON)</p>
          <p className="text-[11px] text-[#141414]/60 font-mono mt-0.5">
            &lt;link rel="icon"&gt; 태그가 없거나 /favicon.ico 경로에서 응답을 받지 못했습니다.
          </p>
        </div>
      </div>
    );
  }

  const shodanQuery = `http.favicon.hash:${favicon.shodanMurmur3}`;

  return (
    <div className="bg-[#D6D5D2] border border-[#141414] p-4 text-[#141414] shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-3 border-b border-[#141414] gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-[11px] font-bold uppercase tracking-widest italic font-serif text-[#141414] flex items-center gap-1.5">
              <span>파비콘 바이너리 & Shodan Murmur3 해시 분석</span>
            </h3>
            <span className="px-1.5 py-0.2 border border-[#141414] bg-[#141414] text-[#E4E3E0] font-mono text-[10px] font-bold">
              발견됨 ({formatBytes(favicon.sizeBytes)})
            </span>
          </div>
          <p className="text-xs text-[#141414]/70 font-mono mt-0.5">
            MurmurHash3 기반 Shodan/Censys 역추적 • MD5 / SHA256 암호화 다이제스트
          </p>
        </div>

        {favicon.shodanMurmur3 !== undefined && (
          <div className="flex items-center gap-1.5">
            <a
              href={`https://www.shodan.io/search?query=http.favicon.hash%3A${favicon.shodanMurmur3}`}
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1 border border-[#141414] bg-[#141414] text-[#E4E3E0] hover:bg-black text-[11px] font-bold font-mono flex items-center gap-1.5 transition-all uppercase"
            >
              <Search className="w-3 h-3" />
              <span>SHODAN 검색 열기</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Visual Favicon Card */}
        <div className="bg-white border border-[#141414] p-3 flex flex-col items-center justify-between shadow-xs">
          <div className="w-full flex items-center justify-between mb-2 text-[10px] font-mono uppercase font-bold text-[#141414]/60">
            <span>미리보기 (PREVIEW)</span>
            <div className="flex items-center border border-[#141414]">
              <button
                onClick={() => setBgMode('light')}
                className={`px-1.5 py-0.2 text-[9px] font-mono uppercase font-bold ${bgMode === 'light' ? 'bg-[#141414] text-[#E4E3E0]' : 'text-[#141414] hover:bg-[#E4E3E0]'}`}
              >
                밝게
              </button>
              <button
                onClick={() => setBgMode('dark')}
                className={`px-1.5 py-0.2 text-[9px] font-mono uppercase font-bold border-l border-[#141414] ${bgMode === 'dark' ? 'bg-[#141414] text-[#E4E3E0]' : 'text-[#141414] hover:bg-[#E4E3E0]'}`}
              >
                어둡게
              </button>
              <button
                onClick={() => setBgMode('grid')}
                className={`px-1.5 py-0.2 text-[9px] font-mono uppercase font-bold border-l border-[#141414] ${bgMode === 'grid' ? 'bg-[#141414] text-[#E4E3E0]' : 'text-[#141414] hover:bg-[#E4E3E0]'}`}
              >
                격자
              </button>
            </div>
          </div>

          <div
            className={`w-28 h-28 flex items-center justify-center p-3 border border-[#141414] my-2 ${
              bgMode === 'dark'
                ? 'bg-[#141414]'
                : bgMode === 'light'
                ? 'bg-[#F2F1ED]'
                : 'bg-[radial-gradient(#141414_1px,transparent_1px)] [background-size:6px_6px] bg-[#E4E3E0]'
            }`}
          >
            {favicon.dataUri ? (
              <img
                src={favicon.dataUri}
                alt="Favicon Preview"
                className="w-16 h-16 object-contain"
              />
            ) : (
              <ImageIcon className="w-10 h-10 text-[#141414]/30" />
            )}
          </div>

          <div className="w-full mt-2 pt-2 border-t border-[#141414]/20 text-center font-mono">
            <span className="text-[10px] text-[#141414] block truncate font-bold" title={favicon.url}>
              {favicon.url}
            </span>
            <span className="text-[9px] text-[#141414]/60 uppercase">
              형식: {favicon.mimeType} • 크기: {formatBytes(favicon.sizeBytes)}
            </span>
          </div>
        </div>

        {/* Hashes & Threat Intel info */}
        <div className="lg:col-span-2 space-y-3">
          {/* Shodan Murmur3 Hash Highlight */}
          <div className="bg-white border-2 border-[#141414] p-3 shadow-xs">
            <div className="flex items-center justify-between mb-1.5 border-b border-[#141414]/20 pb-1">
              <div className="flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-[#D44D26]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#141414] font-mono">
                  SHODAN 파비콘 해시 (MURMUR3 HASH)
                </span>
              </div>
              <span className="text-[9px] font-mono uppercase font-bold px-1.5 py-0.2 bg-[#141414] text-[#E4E3E0]">
                OSINT 피벗 키
              </span>
            </div>

            <div className="flex items-center justify-between p-2 bg-[#E4E3E0]/50 border border-[#141414] my-2">
              <div className="font-mono text-base sm:text-lg font-black text-[#D44D26] tracking-wider">
                {favicon.shodanMurmur3 !== undefined ? favicon.shodanMurmur3 : 'N/A'}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleCopy('shodan-hash', String(favicon.shodanMurmur3))}
                  className="px-2 py-1 bg-white border border-[#141414] hover:bg-[#E4E3E0] text-[10px] font-mono font-bold text-[#141414] flex items-center gap-1 transition-colors uppercase"
                  title="해시값 복사"
                >
                  {copiedKey === 'shodan-hash' ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                  <span>해시 복사</span>
                </button>
                <button
                  onClick={() => handleCopy('shodan-query', shodanQuery)}
                  className="px-2 py-1 bg-[#141414] text-[#E4E3E0] hover:bg-black text-[10px] font-mono font-bold flex items-center gap-1 transition-colors uppercase"
                  title="Shodan 검색 쿼리 복사"
                >
                  {copiedKey === 'shodan-query' ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                  <span>SHODAN 쿼리</span>
                </button>
              </div>
            </div>

            <p className="text-[10px] text-[#141414]/70 font-mono leading-relaxed">
              피벗 활용법: Shodan이나 Censys에서 <code className="bg-[#E4E3E0] px-1 font-bold text-[#141414]">{shodanQuery}</code>를 검색하면 이 파비콘을 공유하는 숨겨진 원본(Origin) 서버, 스테이징 포털, 또는 섀도우 인프라를 역추적할 수 있습니다.
            </p>
          </div>

          {/* Cryptographic Hashes (MD5 & SHA256) */}
          <div className="bg-white border border-[#141414] p-3 space-y-2 font-mono">
            <h4 className="text-[9px] uppercase font-bold text-[#141414]/60 tracking-wider flex items-center gap-1 border-b border-[#141414]/20 pb-1">
              <Hash className="w-3 h-3 text-[#141414]" />
              암호학적 바이너리 다이제스트 (MD5 & SHA-256)
            </h4>

            {/* MD5 */}
            <div>
              <div className="flex items-center justify-between text-[10px] text-[#141414]/60 mb-0.5">
                <span className="font-bold">MD5 해시:</span>
                <button
                  onClick={() => handleCopy('md5', favicon.md5 || '')}
                  className="text-[#141414]/60 hover:text-[#141414] flex items-center gap-0.5"
                >
                  {copiedKey === 'md5' ? <Check className="w-2.5 h-2.5 text-[#16A34A]" /> : <Copy className="w-2.5 h-2.5" />}
                  <span>복사</span>
                </button>
              </div>
              <div className="p-1 bg-[#E4E3E0]/30 font-mono text-xs text-[#141414] font-bold border border-[#141414]/20 break-all">
                {favicon.md5 || 'N/A'}
              </div>
            </div>

            {/* SHA256 */}
            <div>
              <div className="flex items-center justify-between text-[10px] text-[#141414]/60 mb-0.5">
                <span className="font-bold">SHA-256 해시:</span>
                <button
                  onClick={() => handleCopy('sha256', favicon.sha256 || '')}
                  className="text-[#141414]/60 hover:text-[#141414] flex items-center gap-0.5"
                >
                  {copiedKey === 'sha256' ? <Check className="w-2.5 h-2.5 text-[#16A34A]" /> : <Copy className="w-2.5 h-2.5" />}
                  <span>복사</span>
                </button>
              </div>
              <div className="p-1 bg-[#E4E3E0]/30 font-mono text-xs text-[#141414] font-bold border border-[#141414]/20 break-all">
                {favicon.sha256 || 'N/A'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
