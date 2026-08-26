import React, { useState } from 'react';
import { Search, Globe, ArrowRight, Sparkles, History, X } from 'lucide-react';

interface TargetInputBarProps {
  onSearch: (target: string) => void;
  loading: boolean;
  searchHistory: string[];
  onClearHistory: () => void;
}

const PRESET_TARGETS = [
  { label: 'Cloudflare', target: 'cloudflare.com', desc: 'AS13335' },
  { label: 'Google DNS', target: '8.8.8.8:443', desc: 'AS15169' },
  { label: 'GitHub', target: 'https://github.com', desc: 'AS36459' },
  { label: '1.1.1.1', target: '1.1.1.1', desc: 'AS13335' },
  { label: 'Daum', target: 'daum.net', desc: 'AS3786' },
  { label: 'Naver', target: 'naver.com', desc: 'AS23576' },
  { label: 'Wikipedia', target: 'wikipedia.org', desc: 'AS14907' },
];

export const TargetInputBar: React.FC<TargetInputBarProps> = ({
  onSearch,
  loading,
  searchHistory,
  onClearHistory,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputVal.trim();
    if (!trimmed) return;
    setShowHistory(false);
    onSearch(trimmed);
  };

  const handleSelect = (target: string) => {
    setInputVal(target);
    setShowHistory(false);
    onSearch(target);
  };

  return (
    <div className="w-full bg-[#D6D5D2] border border-[#141414] p-4 sm:p-5 text-[#141414] shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-3 border-b border-[#141414] gap-2">
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-widest italic font-serif text-[#141414] flex items-center gap-1.5">
            <span>Spectrum Intelligence 타겟 정찰 질의</span>
          </h2>
          <p className="text-xs text-[#141414]/70 font-mono mt-0.5">
            도메인, URL 또는 IP:포트 입력 (예: <span className="font-bold text-[#141414]">https://api.target.io:443</span>, <span className="font-bold text-[#D44D26]">1.1.1.1</span>, <span className="font-bold text-[#141414]">naver.com</span>)
          </p>
        </div>
        <div className="text-[10px] font-mono uppercase text-[#141414]/60 font-semibold">
          모드: 수동정찰 & 능동 소켓 프로빙
        </div>
      </div>

      {/* Input Box */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center border border-[#141414] bg-white">
          <div className="absolute left-3 text-xs font-mono font-bold text-[#141414]/60 flex items-center pointer-events-none select-none">
            <span>입력 &gt;</span>
          </div>

          <input
            id="target-recon-input"
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onFocus={() => searchHistory.length > 0 && setShowHistory(true)}
            placeholder="https://example.com, 104.26.10.228:443, cloudflare.com, naver.com..."
            disabled={loading}
            className="w-full pl-20 pr-28 sm:pr-36 py-2.5 sm:py-3 bg-transparent text-[#141414] font-mono text-xs sm:text-sm placeholder:text-[#141414]/40 outline-none focus:ring-1 focus:ring-[#141414]"
          />

          <div className="absolute right-1 flex items-center gap-1">
            {inputVal && !loading && (
              <button
                type="button"
                onClick={() => setInputVal('')}
                className="p-1 text-[#141414]/50 hover:text-[#141414]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              id="btn-submit-recon"
              type="submit"
              disabled={loading || !inputVal.trim()}
              className="px-4 py-2 bg-[#141414] text-[#E4E3E0] font-bold text-xs uppercase hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 font-mono shrink-0"
            >
              {loading ? (
                <>
                  <div className="w-3 h-3 border-2 border-[#E4E3E0] border-t-transparent animate-spin" />
                  <span>스캔 중...</span>
                </>
              ) : (
                <>
                  <span>정찰 시작</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* History Dropdown */}
        {showHistory && searchHistory.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 p-3 bg-[#E4E3E0] border border-[#141414] shadow-xl z-30 font-mono">
            <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-[#141414]/20 text-[10px] text-[#141414]/70 font-semibold uppercase">
              <span className="flex items-center gap-1">
                <History className="w-3 h-3 text-[#141414]" />
                최근 정찰 기록 (Query Log)
              </span>
              <button
                type="button"
                onClick={onClearHistory}
                className="text-[#D44D26] hover:underline font-bold"
              >
                기록 삭제
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
              {searchHistory.map((hist, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelect(hist)}
                  className="px-2 py-0.5 border border-[#141414]/40 bg-white/60 hover:bg-white text-[11px] text-[#141414] transition-colors"
                >
                  <span>{hist}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </form>

      {/* Preset Quick Chips */}
      <div className="mt-3 flex items-center flex-wrap gap-1.5 pt-2.5 border-t border-[#141414]/20 text-xs">
        <span className="text-[10px] uppercase font-mono font-bold text-[#141414]/60 mr-1">
          빠른 프리셋:
        </span>
        {PRESET_TARGETS.map((item) => (
          <button
            key={item.target}
            type="button"
            onClick={() => handleSelect(item.target)}
            disabled={loading}
            className="px-2 py-0.5 border border-[#141414] bg-white/40 hover:bg-white text-[11px] font-mono text-[#141414] transition-all flex items-center gap-1 disabled:opacity-50"
          >
            <span className="font-bold">{item.label}</span>
            <span className="text-[10px] text-[#D44D26] font-semibold">[{item.desc}]</span>
          </button>
        ))}
      </div>
    </div>
  );
};
