# Spectrum Intelligence — munyongwhois

도메인 또는 IP를 입력하면 DNS, ASN/GeoIP, HTTP 보안 헤더, TLS 인증서, 포트, 기술 스택, 파비콘 해시와 WHOIS/RDAP 등록 정보를 한 번에 조회하는 OSINT 대시보드입니다.

## 실행

Node.js 20 이상이 필요합니다.

```bash
npm install
cp .env.example .env
npm run dev
```

브라우저에서 `http://localhost:3000`을 엽니다. `GEMINI_API_KEY`는 선택 사항이며, 없으면 규칙 기반 분석 결과를 표시합니다.

## 명령어

- `npm run dev` — 개발 서버
- `npm run lint` — TypeScript 검사
- `npm run build` — 프로덕션 빌드
- `npm start` — 빌드된 서버 실행

## Render 배포

저장소 루트의 `render.yaml`을 Blueprint로 가져오면 무료 Node Web Service가 생성됩니다. 상태 확인 경로는 `/api/health`이며, Gemini 키가 없어도 규칙 기반 분석으로 동작합니다. AI 분석을 사용하려면 Render 환경 변수에 `GEMINI_API_KEY`를 Secret으로 추가하세요.

## 주의

포트 연결 검사와 외부 등록 정보 조회를 수행하므로 본인이 소유하거나 조회 권한이 있는 대상에만 사용하세요.

- 사설망, 루프백, 링크 로컬 및 예약 주소는 기본적으로 차단됩니다.
- 요청은 IP별 분당 10회, 동시에 4회로 제한됩니다.
- HTTP 본문과 파비콘은 각각 최대 1MB까지만 수집합니다.
- 기본 포트 검사는 80/443과 사용자가 명시한 포트만 대상으로 합니다.
- `ALLOW_PRIVATE_TARGETS=true`와 `ENABLE_EXTENDED_PORT_SCAN=true`는 격리된 로컬 환경에서만 사용하세요.
