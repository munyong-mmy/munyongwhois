import React from 'react';
import { Sparkles, CheckCircle2, RefreshCw, BookOpen, Lightbulb } from 'lucide-react';
import { AiAnalysisResult, ReconReport } from '../types';

interface AiAnalystCardProps {
  report: ReconReport;
  aiAnalysis?: AiAnalysisResult;
  onRunAiAnalysis: () => void;
  loadingAi: boolean;
}

export const AiAnalystCard: React.FC<AiAnalystCardProps> = ({
  report,
  aiAnalysis,
  onRunAiAnalysis,
  loadingAi,
}) => {
  return (
    <div className="bg-[#D6D5D2] border-2 border-[#141414] p-4 text-[#141414] shadow-sm relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-3 border-b border-[#141414] gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-[11px] font-bold uppercase tracking-widest italic font-serif text-[#141414] flex items-center gap-1.5">
              <span>Gemini AI 위협 인텔리전스 및 보안 감사 (AI Recon Audit)</span>
            </h3>
            <span className="px-1.5 py-0.2 border border-[#141414] bg-[#141414] text-[#E4E3E0] font-mono text-[10px] font-bold uppercase">
              AI Powered
            </span>
          </div>
          <p className="text-xs text-[#141414]/70 font-mono mt-0.5">
            ASN 소유자, HTTP 응답 헤더, SSL 인증서, Murmur3 파비콘 및 개방 포트 공격 표면 통합 분석
          </p>
        </div>

        <button
          onClick={onRunAiAnalysis}
          disabled={loadingAi}
          className="px-3 py-1 bg-[#141414] hover:bg-black text-[#E4E3E0] text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all uppercase disabled:opacity-50"
        >
          <RefreshCw className={`w-3 h-3 ${loadingAi ? 'animate-spin' : ''}`} />
          <span>{loadingAi ? 'AI 정밀 분석 중...' : 'AI 보안 분석 실행'}</span>
        </button>
      </div>

      {!aiAnalysis ? (
        <div className="p-6 text-center bg-white border border-[#141414]">
          <Sparkles className="w-8 h-8 text-[#141414]/40 mx-auto mb-2" />
          <p className="text-xs font-bold font-mono text-[#141414] uppercase">AI 보안 위협 종합 진단 준비 완료</p>
          <p className="text-[11px] text-[#141414]/60 font-mono mt-0.5 max-w-md mx-auto">
            인프라 구성 형태, 노출된 공격 표면, 보안 결함 및 구체적 조치 권고 사항을 인공지능이 종합 분석합니다.
          </p>
          <button
            onClick={onRunAiAnalysis}
            disabled={loadingAi}
            className="mt-3 px-4 py-1.5 bg-[#D44D26] hover:bg-[#b83e1c] text-white font-mono font-bold text-xs uppercase transition-all"
          >
            AI 보안 감사 실행
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Executive Summary Row */}
          <div className="bg-white border border-[#141414] p-3 shadow-xs font-mono">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 border-b border-[#141414]/20 pb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#141414] flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-[#141414]" />
                종합 보안 요약 및 위협 프로필
              </span>

              <div className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.2 border border-[#141414] text-[10px] font-bold bg-[#141414] text-[#E4E3E0] uppercase">
                  위협 수준: {aiAnalysis.threatLevel}
                </span>
                <span className="px-1.5 py-0.2 border border-[#141414] text-[10px] font-bold bg-[#E4E3E0] text-[#141414]">
                  위험도 점수: <strong className="text-[#D44D26]">{aiAnalysis.riskScore} / 100</strong>
                </span>
              </div>
            </div>

            <p className="text-xs text-[#141414] leading-relaxed font-sans font-medium">
              {aiAnalysis.summary}
            </p>

            {aiAnalysis.infrastructureInsight && (
              <div className="mt-2 pt-2 border-t border-[#141414]/20 text-[11px] text-[#141414]/80 leading-relaxed font-mono">
                <strong className="text-[#141414] uppercase">인프라 아키텍처 분석: </strong>
                {aiAnalysis.infrastructureInsight}
              </div>
            )}
          </div>

          {/* Key Findings & Recommendations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Key Findings */}
            <div className="bg-white border border-[#141414] p-3 shadow-xs">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#141414] mb-2 flex items-center gap-1 font-mono border-b border-[#141414]/20 pb-1">
                <CheckCircle2 className="w-3 h-3 text-[#141414]" />
                주요 정찰 결과 및 취약점 (Key Findings)
              </h4>
              <ul className="space-y-1.5 text-xs font-mono">
                {(aiAnalysis.keyFindings || []).map((finding, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 text-[#141414] leading-relaxed">
                    <span className="text-[#D44D26] font-bold shrink-0">•</span>
                    <span>{finding}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommendations */}
            <div className="bg-white border border-[#141414] p-3 shadow-xs">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#141414] mb-2 flex items-center gap-1 font-mono border-b border-[#141414]/20 pb-1">
                <Lightbulb className="w-3 h-3 text-[#141414]" />
                권장 보안 조치 사항 (Recommendations)
              </h4>
              <ul className="space-y-1.5 text-xs font-mono">
                {(aiAnalysis.recommendations || []).map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 text-[#141414] leading-relaxed">
                    <span className="text-[#16A34A] font-bold shrink-0">✓</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
