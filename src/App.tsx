import React, { useState, useEffect } from 'react';
import {
  Radar,
  Radio,
  Server,
  Image as ImageIcon,
  Lock,
  Network,
  Sparkles,
  Layers,
  Search,
  AlertCircle,
  CheckCircle2,
  FileText,
  Shield,
  Activity,
  ArrowRight,
} from 'lucide-react';
import { ReconReport, AiAnalysisResult } from './types';
import { Navbar } from './components/Navbar';
import { TargetInputBar } from './components/TargetInputBar';
import { OverviewHero } from './components/OverviewHero';
import { AsnGeoCard } from './components/AsnGeoCard';
import { HttpResponseCard } from './components/HttpResponseCard';
import { FaviconCard } from './components/FaviconCard';
import { SslCertCard } from './components/SslCertCard';
import { DnsRecordsCard } from './components/DnsRecordsCard';
import { PortProbeCard } from './components/PortProbeCard';
import { TechStackCard } from './components/TechStackCard';
import { AiAnalystCard } from './components/AiAnalystCard';
import { ExternalToolsCard } from './components/ExternalToolsCard';
import { RdapCard } from './components/RdapCard';

const STORAGE_KEY = 'osint_recon_history_v1';

export default function App() {
  const [report, setReport] = useState<ReconReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'asn' | 'rdap' | 'http' | 'favicon' | 'ssl' | 'dns' | 'ports' | 'ai'>('all');
  const [loadingAi, setLoadingAi] = useState(false);

  // Load history
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setSearchHistory(JSON.parse(saved));
      }
    } catch {
      // Ignore
    }
  }, []);

  // Save history helper
  const addToHistory = (target: string) => {
    try {
      const filtered = [target, ...searchHistory.filter((t) => t.toLowerCase() !== target.toLowerCase())].slice(0, 15);
      setSearchHistory(filtered);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    } catch {
      // Ignore
    }
  };

  const handleClearHistory = () => {
    setSearchHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleRunRecon = async (targetInput: string) => {
    if (!targetInput.trim()) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/recon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: targetInput }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.details || errData.error || `Request failed with status ${res.status}`);
      }

      const data: ReconReport = await res.json();
      setReport(data);
      addToHistory(targetInput);

      // Auto trigger AI analysis in background for complete report
      triggerAiAnalysis(data);
    } catch (err: any) {
      console.error('Recon search error:', err);
      setErrorMsg(err.message || '인식 및 정찰 과정에서 네트워크 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const triggerAiAnalysis = async (currentReport?: ReconReport) => {
    const reportData = currentReport || report;
    if (!reportData) return;

    setLoadingAi(true);
    try {
      const res = await fetch('/api/analyze-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report: reportData }),
      });

      if (res.ok) {
        const aiData: AiAnalysisResult = await res.json();
        setReport((prev) => (prev ? { ...prev, aiAnalysis: aiData } : null));
      }
    } catch (e) {
      console.error('AI analysis request failed:', e);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] flex flex-col font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Top Navigation */}
      <Navbar
        report={report}
        loading={loading}
        onRefresh={() => report && handleRunRecon(report.target.input)}
        onSelectSample={(t) => handleRunRecon(t)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4">
        {/* Search Input Hero Section */}
        <TargetInputBar
          onSearch={handleRunRecon}
          loading={loading}
          searchHistory={searchHistory}
          onClearHistory={handleClearHistory}
        />

        {!report && !loading && (
          <div className="border border-[#141414]/40 bg-white/50 px-3 py-2 text-[11px] font-mono text-[#141414]/70">
            본인이 소유하거나 명시적으로 조회 권한을 받은 공개 자산만 검사하세요. 내부망과 예약 주소는 기본적으로 차단됩니다.
          </div>
        )}

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3 bg-white border-2 border-[#DC2626] text-[#DC2626] flex items-start gap-2.5 shadow-xs font-mono text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold uppercase block">정찰 스캔 중 오류 발생 (Scan Error)</span>
              <span>{errorMsg}</span>
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && !report && (
          <div className="p-8 text-center bg-[#D6D5D2] border border-[#141414] space-y-3 font-mono">
            <div className="w-8 h-8 border-2 border-[#141414] border-t-transparent animate-spin mx-auto" />
            <div className="text-xs font-bold text-[#141414] uppercase">
              타겟 인프라 실시간 정찰 중: DNS • ASN • HTTP • 파비콘 • SSL • 포트 스캔
            </div>
            <p className="text-[11px] text-[#141414]/70">
              글로벌 BGP 라우팅 테이블 조회 및 소켓 연결 테스트를 진행하고 있습니다...
            </p>
          </div>
        )}

        {/* Loaded Recon Report View */}
        {report && (
          <div className="space-y-4">
            {/* 1. Overview Hero */}
            <OverviewHero report={report} />

            {/* View Filter Segmented Controls */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#141414] scrollbar-none text-xs font-mono font-bold">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-3 py-1.5 uppercase transition-all flex items-center gap-1 shrink-0 ${
                  activeTab === 'all'
                    ? 'bg-[#141414] text-[#E4E3E0]'
                    : 'border border-[#141414]/40 bg-white/40 hover:bg-white text-[#141414]'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>전체 종합 (ALL)</span>
              </button>

              <button
                onClick={() => setActiveTab('asn')}
                className={`px-3 py-1.5 uppercase transition-all flex items-center gap-1 shrink-0 ${
                  activeTab === 'asn'
                    ? 'bg-[#141414] text-[#E4E3E0]'
                    : 'border border-[#141414]/40 bg-white/40 hover:bg-white text-[#141414]'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>ASN & 라우팅</span>
              </button>

              <button
                onClick={() => setActiveTab('rdap')}
                className={`px-3 py-1.5 uppercase transition-all flex items-center gap-1 shrink-0 ${activeTab === 'rdap' ? 'bg-[#141414] text-[#E4E3E0]' : 'border border-[#141414]/40 bg-white/40 hover:bg-white text-[#141414]'}`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>WHOIS / RDAP</span>
              </button>

              <button
                onClick={() => setActiveTab('http')}
                className={`px-3 py-1.5 uppercase transition-all flex items-center gap-1 shrink-0 ${
                  activeTab === 'http'
                    ? 'bg-[#141414] text-[#E4E3E0]'
                    : 'border border-[#141414]/40 bg-white/40 hover:bg-white text-[#141414]'
                }`}
              >
                <Server className="w-3.5 h-3.5" />
                <span>HTTP & 헤더</span>
              </button>

              <button
                onClick={() => setActiveTab('favicon')}
                className={`px-3 py-1.5 uppercase transition-all flex items-center gap-1 shrink-0 ${
                  activeTab === 'favicon'
                    ? 'bg-[#141414] text-[#E4E3E0]'
                    : 'border border-[#141414]/40 bg-white/40 hover:bg-white text-[#141414]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>파비콘 & SHODAN</span>
              </button>

              <button
                onClick={() => setActiveTab('ssl')}
                className={`px-3 py-1.5 uppercase transition-all flex items-center gap-1 shrink-0 ${
                  activeTab === 'ssl'
                    ? 'bg-[#141414] text-[#E4E3E0]'
                    : 'border border-[#141414]/40 bg-white/40 hover:bg-white text-[#141414]'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>SSL 인증서</span>
              </button>

              <button
                onClick={() => setActiveTab('dns')}
                className={`px-3 py-1.5 uppercase transition-all flex items-center gap-1 shrink-0 ${
                  activeTab === 'dns'
                    ? 'bg-[#141414] text-[#E4E3E0]'
                    : 'border border-[#141414]/40 bg-white/40 hover:bg-white text-[#141414]'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span>DNS 레코드</span>
              </button>

              <button
                onClick={() => setActiveTab('ports')}
                className={`px-3 py-1.5 uppercase transition-all flex items-center gap-1 shrink-0 ${
                  activeTab === 'ports'
                    ? 'bg-[#141414] text-[#E4E3E0]'
                    : 'border border-[#141414]/40 bg-white/40 hover:bg-white text-[#141414]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>포트 & 기술 스택</span>
              </button>

              <button
                onClick={() => setActiveTab('ai')}
                className={`px-3 py-1.5 uppercase transition-all flex items-center gap-1 shrink-0 ${
                  activeTab === 'ai'
                    ? 'bg-[#141414] text-[#E4E3E0]'
                    : 'border border-[#141414]/40 bg-white/40 hover:bg-white text-[#141414]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#CA8A04]" />
                <span>AI 위협 분석</span>
              </button>
            </div>

            {/* Dynamic Section Rendering based on activeTab */}
            {(activeTab === 'all' || activeTab === 'asn') && (
              <AsnGeoCard geoAsn={report.geoAsn} ip={report.target.ip} />
            )}

            {(activeTab === 'all' || activeTab === 'rdap') && <RdapCard rdap={report.rdap} />}

            {(activeTab === 'all' || activeTab === 'http') && (
              <HttpResponseCard http={report.http} />
            )}

            {(activeTab === 'all' || activeTab === 'favicon') && (
              <FaviconCard favicon={report.favicon} />
            )}

            {(activeTab === 'all' || activeTab === 'ssl') && (
              <SslCertCard ssl={report.ssl} domain={report.target.domain} />
            )}

            {(activeTab === 'all' || activeTab === 'dns') && (
              <DnsRecordsCard dns={report.dns} domain={report.target.domain} />
            )}

            {(activeTab === 'all' || activeTab === 'ports') && (
              <>
                <PortProbeCard ports={report.ports} ip={report.target.ip} />
                <TechStackCard techStack={report.techStack} />
              </>
            )}

            {(activeTab === 'all' || activeTab === 'ai') && (
              <AiAnalystCard
                report={report}
                aiAnalysis={report.aiAnalysis}
                onRunAiAnalysis={() => triggerAiAnalysis()}
                loadingAi={loadingAi}
              />
            )}

            {/* External OSINT Hub (Always visible or on All) */}
            <ExternalToolsCard report={report} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#141414] bg-[#E4E3E0] py-4 mt-8 text-center text-[10px] text-[#141414]/60 font-mono uppercase">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>SPECTRUM INTELLIGENCE • RECON & OSINT INSPECTOR</span>
          <span>BGP AS ROUTING • MURMUR3 FAVICON HASH • TLS 1.3 • DNS PROBES</span>
        </div>
      </footer>
    </div>
  );
}
