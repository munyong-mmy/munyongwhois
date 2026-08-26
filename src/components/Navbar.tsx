import React from 'react';
import { ShieldCheck, Radar, Terminal, RefreshCw, FileText, Download, Code2, Activity } from 'lucide-react';
import { ReconReport } from '../types';
import { generateMarkdownReport, copyToClipboard } from '../utils/formatters';

interface NavbarProps {
  report: ReconReport | null;
  loading: boolean;
  onRefresh: () => void;
  onSelectSample: (target: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ report, loading, onRefresh, onSelectSample }) => {
  const [copiedCurl, setCopiedCurl] = React.useState(false);

  const handleCopyCurl = async () => {
    if (!report) return;
    const curl = `curl -I "${report.target.fullUrl}"`;
    const ok = await copyToClipboard(curl);
    if (ok) {
      setCopiedCurl(true);
      setTimeout(() => setCopiedCurl(false), 2000);
    }
  };

  const handleDownloadJson = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `recon-${report.target.domain || report.target.ip}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadMd = () => {
    if (!report) return;
    const md = generateMarkdownReport(report);
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `recon-report-${report.target.domain || report.target.ip}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#141414] bg-[#E4E3E0] shrink-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#141414] flex items-center justify-center shrink-0">
            <span className="text-[#E4E3E0] font-bold text-xs font-mono">S.I</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold uppercase tracking-tighter text-base sm:text-lg text-[#141414]">
                Spectrum Intelligence
              </h1>
              <span className="text-[9px] font-mono px-1.5 py-0.5 border border-[#141414] font-bold uppercase bg-[#D6D5D2]">
                RECON v2.5
              </span>
            </div>
            <p className="text-[10px] text-[#141414]/60 font-mono hidden sm:block">
              ASN • BGP 라우팅 • HTTP 핑거프린트 • SHODAN MURMUR3 • SSL • DNS 인텔리전스
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {report && (
            <>
              <button
                id="btn-copy-curl"
                onClick={handleCopyCurl}
                title="cURL 명령어 복사"
                className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 border border-[#141414] bg-[#E4E3E0] text-xs font-mono text-[#141414] hover:bg-[#D6D5D2] font-bold uppercase transition-colors"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>{copiedCurl ? '복사됨!' : 'cURL 복사'}</span>
              </button>

              <button
                id="btn-download-json"
                onClick={handleDownloadJson}
                title="JSON 리포트 다운로드"
                className="flex items-center gap-1.5 px-2.5 py-1.5 border border-[#141414] bg-[#E4E3E0] text-xs font-mono text-[#141414] hover:bg-[#D6D5D2] font-bold uppercase transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>JSON</span>
              </button>

              <button
                id="btn-download-md"
                onClick={handleDownloadMd}
                title="Markdown 분석 보고서 다운로드"
                className="flex items-center gap-1.5 px-2.5 py-1.5 border border-[#141414] bg-[#E4E3E0] text-xs font-mono text-[#141414] hover:bg-[#D6D5D2] font-bold uppercase transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">보고서 (.MD)</span>
              </button>

              <button
                id="btn-refresh-recon"
                onClick={onRefresh}
                disabled={loading}
                title="정찰 새로고침"
                className="p-1.5 border border-[#141414] bg-[#141414] text-[#E4E3E0] hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </>
          )}

          <div className="hidden lg:flex items-center gap-2 pl-3 border-l border-[#141414] text-[10px] text-[#141414] font-mono font-bold uppercase">
            <span className="w-2 h-2 bg-[#16A34A] animate-pulse" />
            <span>실시간 가동중</span>
          </div>
        </div>
      </div>
    </header>
  );
};
