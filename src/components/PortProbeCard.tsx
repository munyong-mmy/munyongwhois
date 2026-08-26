import React from 'react';
import { Network, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { PortProbeResult } from '../types';

interface PortProbeCardProps {
  ports: PortProbeResult[];
  ip: string;
}

export const PortProbeCard: React.FC<PortProbeCardProps> = ({ ports, ip }) => {
  const openCount = ports.filter((p) => p.open).length;

  return (
    <div className="bg-[#D6D5D2] border border-[#141414] p-4 text-[#141414] shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-3 border-b border-[#141414] gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-[11px] font-bold uppercase tracking-widest italic font-serif text-[#141414] flex items-center gap-1.5">
              <span>주요 포트 접속 상태 및 소켓 프로브 (Port Probe)</span>
            </h3>
            <span className="px-1.5 py-0.2 border border-[#141414] bg-[#141414] text-[#E4E3E0] font-mono text-[10px] font-bold">
              {openCount} / {ports.length} 개 포트 개방됨
            </span>
          </div>
          <p className="text-xs text-[#141414]/70 font-mono mt-0.5">
            HTTP(S), SSH, DNS, Database, Cache 및 관리 서비스 포트 TCP 핸드셰이크 실시간 검증
          </p>
        </div>

        <div className="text-xs font-mono text-[#141414]/70 font-semibold">
          검사된 IP: <span className="text-[#141414] font-bold">{ip}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {ports.map((p) => {
          const isOpen = p.open;
          return (
            <div
              key={p.port}
              className={`p-2.5 border transition-all flex flex-col justify-between ${
                isOpen
                  ? 'bg-white border-2 border-[#141414] shadow-xs'
                  : 'bg-[#E4E3E0]/40 border border-[#141414]/20 opacity-70'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5 border-b border-[#141414]/10 pb-1">
                <span className="text-xs font-black font-mono text-[#141414]">
                  :{p.port}
                </span>
                {isOpen ? (
                  <span className="flex items-center gap-0.5 text-[9px] font-bold font-mono bg-[#16A34A] text-white px-1 py-0.2 uppercase">
                    OPEN (열림)
                  </span>
                ) : (
                  <span className="flex items-center gap-0.5 text-[9px] font-mono font-bold text-[#141414]/40 uppercase">
                    CLOSED (닫힘)
                  </span>
                )}
              </div>

              <div>
                <div className="text-[11px] font-mono font-bold text-[#141414] truncate uppercase" title={p.service}>
                  {p.service}
                </div>

                {isOpen && p.latencyMs !== undefined && (
                  <div className="text-[9px] font-mono text-[#141414]/60 flex items-center gap-1 mt-0.5 font-bold">
                    <Clock className="w-2.5 h-2.5 text-[#141414]" />
                    <span>{p.latencyMs} ms</span>
                  </div>
                )}

                {p.banner && (
                  <div className="text-[9px] font-mono text-[#D44D26] truncate mt-1 bg-[#E4E3E0] px-1 py-0.2 border border-[#141414]/20 font-bold" title={p.banner}>
                    {p.banner}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
