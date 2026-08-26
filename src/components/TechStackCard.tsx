import React from 'react';
import { Layers } from 'lucide-react';
import { TechStackItem } from '../types';

interface TechStackCardProps {
  techStack: TechStackItem[];
}

export const TechStackCard: React.FC<TechStackCardProps> = ({ techStack }) => {
  return (
    <div className="bg-[#D6D5D2] border border-[#141414] p-4 text-[#141414] shadow-xs">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#141414]">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-[11px] font-bold uppercase tracking-widest italic font-serif text-[#141414] flex items-center gap-1.5">
              <span>웹 기술 스택 및 프레임워크 핑거프린트 (Tech Stack)</span>
            </h3>
            <span className="px-1.5 py-0.2 border border-[#141414] bg-[#141414] text-[#E4E3E0] font-mono text-[10px] font-bold">
              {techStack.length}개 탐지됨
            </span>
          </div>
          <p className="text-xs text-[#141414]/70 font-mono mt-0.5">
            HTTP 응답 헤더, 쿠키, 스크립트 번들, 런타임 흔적 및 HTML DOM 휴리스틱 분석 결과
          </p>
        </div>
      </div>

      {techStack.length === 0 ? (
        <div className="p-6 text-center bg-white border border-[#141414]">
          <Layers className="w-8 h-8 text-[#141414]/40 mx-auto mb-2" />
          <p className="text-xs font-bold font-mono text-[#141414] uppercase">식별된 소프트웨어 서명이 없습니다</p>
          <p className="text-[11px] text-[#141414]/60 font-mono mt-0.5">서버 헤더가 난독화/제거되었거나 알려진 프레임워크 서명이 탐지되지 않았습니다.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {techStack.map((tech, idx) => (
            <div
              key={idx}
              className="p-3 bg-white border border-[#141414] shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2 mb-1.5 border-b border-[#141414]/10 pb-1">
                <span className="font-bold text-xs text-[#141414] font-mono uppercase">{tech.name}</span>
                <span className="text-[9px] font-bold font-mono px-1.5 py-0.2 uppercase border border-[#141414] bg-[#141414] text-[#E4E3E0]">
                  {tech.category}
                </span>
              </div>

              <div className="text-[10px] text-[#141414]/80 font-mono bg-[#E4E3E0]/40 p-1.5 border border-[#141414]/20 truncate">
                <span className="text-[#141414]/50 uppercase font-bold text-[9px] block">탐지 근거:</span>
                <span className="text-[#141414] font-bold truncate block" title={tech.evidence}>
                  {tech.evidence}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
