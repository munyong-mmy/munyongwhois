import React from 'react';
import { ExternalLink } from 'lucide-react';
import { ReconReport } from '../types';

interface ExternalToolsCardProps {
  report: ReconReport;
}

export const ExternalToolsCard: React.FC<ExternalToolsCardProps> = ({ report }) => {
  const { target, geoAsn, favicon } = report;
  const ip = target.ip;
  const domain = target.domain || ip;

  const tools = [
    {
      name: 'SHODAN HOST',
      desc: '포트 스캔, 배너 정보, 취약점 태그 및 허니팟 점수 조회',
      url: `https://www.shodan.io/host/${ip}`,
      category: '위협 정찰',
    },
    ...(favicon?.shodanMurmur3 !== undefined
      ? [
          {
            name: 'SHODAN FAVICON DORK',
            desc: `전세계에서 동일한 파비콘 해시(${favicon.shodanMurmur3})를 가진 서버 검색`,
            url: `https://www.shodan.io/search?query=http.favicon.hash%3A${favicon.shodanMurmur3}`,
            category: '파비콘 피벗',
          },
        ]
      : []),
    {
      name: 'CENSYS SEARCH',
      desc: '인터넷 전역 스캔 데이터셋, TLS 인증서 맵 및 서비스 핑거프린트',
      url: `https://search.censys.io/hosts/${ip}`,
      category: '공격 표면',
    },
    {
      name: 'VIRUSTOTAL',
      desc: '70개 이상의 백신 엔진 멀티 스캐너 및 악성코드 평판 조회',
      url: target.domain
        ? `https://www.virustotal.com/gui/domain/${target.domain}`
        : `https://www.virustotal.com/gui/ip-address/${ip}`,
      category: '보안 평판',
    },
    {
      name: 'ABUSEIPDB',
      desc: '집단 지성 IP 악용 신고, DDoS 및 무차별 대입 공격(Brute-force) 이력',
      url: `https://www.abuseipdb.com/check/${ip}`,
      category: '악용 이력',
    },
    {
      name: 'BGP.HE.NET',
      desc: 'Hurricane Electric BGP 라우팅 프리픽스 및 피어링 그래프',
      url: geoAsn.asn ? `https://bgp.he.net/${geoAsn.asn}` : `https://bgp.he.net/ip/${ip}`,
      category: 'BGP 라우팅',
    },
    {
      name: 'URLSCAN.IO',
      desc: '샌드박스 브라우저 스크린샷 및 DOM 트리/리소스 분석',
      url: `https://urlscan.io/search/#${domain}`,
      category: '웹 스캐너',
    },
    {
      name: 'CRT.SH',
      desc: '인증서 투명성(CT) 로그 기반 숨겨진 서브도메인 발굴',
      url: `https://crt.sh/?q=${domain}`,
      category: 'CT 인증서 로그',
    },
    {
      name: 'WAYBACK MACHINE',
      desc: '과거 웹페이지 스냅샷 및 아카이브 이력 조회',
      url: `https://web.archive.org/web/*/${domain}`,
      category: '웹 아카이브',
    },
  ];

  return (
    <div className="bg-[#D6D5D2] border border-[#141414] p-4 text-[#141414] shadow-xs">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#141414]">
        <div>
          <h3 className="text-[11px] font-bold uppercase tracking-widest italic font-serif text-[#141414] flex items-center gap-1.5">
            <span>외부 위협 인텔리전스 및 OSINT 피벗 도구 (OSINT Launchpad)</span>
          </h3>
          <p className="text-xs text-[#141414]/70 font-mono mt-0.5">
            Shodan, Censys, VirusTotal, AbuseIPDB, CRT.sh 및 BGP 툴킷으로 즉시 이동하여 심층 분석
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {tools.map((tool) => (
          <a
            key={tool.name}
            href={tool.url}
            target="_blank"
            rel="noreferrer"
            className="p-3 bg-white border border-[#141414] hover:bg-[#E4E3E0] transition-colors flex flex-col justify-between group shadow-xs"
          >
            <div className="flex items-center justify-between mb-1 border-b border-[#141414]/10 pb-1">
              <span className="font-mono font-bold text-xs text-[#141414] flex items-center gap-1">
                <span>{tool.name}</span>
                <ExternalLink className="w-3 h-3 text-[#141414]/60 group-hover:text-[#141414]" />
              </span>
              <span className="text-[9px] font-mono font-bold px-1 py-0.2 bg-[#141414] text-[#E4E3E0] uppercase">
                {tool.category}
              </span>
            </div>
            <p className="text-[10px] text-[#141414]/70 font-mono leading-relaxed">{tool.desc}</p>
          </a>
        ))}
      </div>
    </div>
  );
};
