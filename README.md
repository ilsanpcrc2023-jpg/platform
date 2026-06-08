# 일차의료 통합관리 플랫폼

일차의료개발센터를 위한 통합 환자관리 플랫폼입니다.
원본 디자인 프로토타입(`platform.html`)을 **Next.js + Prisma + SQLite** 기반의
실제 풀스택 애플리케이션으로 구축했습니다.

## 기술 스택

| 영역 | 기술 |
|------|------|
| 프레임워크 | Next.js 15 (App Router) + React 19 |
| 언어 | TypeScript |
| ORM / DB | Prisma + SQLite |
| 스타일 | 원본 `platform.html` CSS 디자인 그대로 포팅 (`src/app/globals.css`) |

## 주요 기능

- **대시보드** — 신호등 관제센터(환자 1명=dot 1개), 통계 카드, 성별/연령대 분포, 질병 Top 10 (모두 DB 실시간 집계)
- **맞춤 환자관리 (One-way)** — 환자군 필터(나이·등록일·관리군·상태·생활습관·질병) → AI 교육 문구 생성 → 일괄 발송
- **주기적 환자관리** — 발송 이력 조회
- **환자 상담 (Two-way)** — 집중관리군·교육응답·의원의뢰 상담 관리
- **재택의료** — 방문 일정 관리
- **지역의원 연계** — 연계 의원별 의뢰/회송 현황
- **고급 기능** — 연계 플랫폼/도구 모음
- **환자 등록** — QR + 직접 입력 폼 (DB 영속화, 동의 검증)
- **환자 상세** — 기본정보·케어플랜 / 서비스 기록(추가 가능) / 데이터 추이 탭

## 실행 방법

```bash
# 1. 의존성 설치
npm install

# 2. 데이터베이스 생성 + 시드 (100명 데모 환자 + 의원/이력/상담 데이터)
npm run db:push
npm run db:seed

# 3. 개발 서버
npm run dev          # http://localhost:3000

# 또는 프로덕션 빌드 후 실행
npm run build
npm run start
```

DB를 초기 상태로 되돌리려면:

```bash
npm run db:reset
```

## API

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/api/stats` | 대시보드 집계 |
| GET | `/api/patients` | 환자 목록 (쿼리 필터 지원) |
| POST | `/api/patients` | 신규 환자 등록 |
| GET/PUT | `/api/patients/[id]` | 환자 상세 조회 / 수정 |
| POST | `/api/patients/[id]/services` | 서비스 기록 추가 |
| GET/POST | `/api/send-history` | 발송 이력 조회 / 기록 |
| POST | `/api/ai/generate` | 환자군 특성 기반 교육 문구 생성 |
| GET | `/api/clinics` `/api/consults` `/api/homecare` | 각 영역 데이터 |

## 디렉터리 구조

```
prisma/
  schema.prisma      # 데이터 모델 (Patient, CarePlan, ServiceRecord, Clinic, ...)
  seed.ts            # 데모 데이터 시드 (원본 100명 환자 생성 로직 포팅)
src/
  app/
    page.tsx         # 대시보드
    patients/        # 맞춤 환자관리 + 상세([id])
    services/ consult/ homecare/ clinics/ advanced/ register/
    api/             # 라우트 핸들러 (백엔드)
    globals.css      # 원본 디자인 CSS
  components/         # Sidebar, Toast
  lib/               # prisma, meta(상수/타입), serialize, logo
platform.html        # 원본 디자인 프로토타입 (참조용)
```

> `platform.html`은 본 프로젝트의 출발점이 된 원본 디자인 시안으로 참조용으로 보관합니다.
