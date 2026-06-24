# Security Scanner Web Frontend

Security Scanner의 웹 인터페이스입니다. 코드를 입력하면 실시간으로 보안 취약점을 분석합니다.

## 기능

- Monaco Editor 기반 코드 에디터
- 실시간 보안 스캔
- 취약점 상세 정보 (CWE, OWASP 링크)
- 다크/라이트 테마 지원
- 반응형 디자인

## 빠른 시작

### 1. 의존성 설치

```bash
cd frontend
npm install
```

### 2. 환경 변수 설정

```bash
cp .env.example .env.local
# .env.local 파일에서 API URL 수정
```

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 http://localhost:3000 접속

### 4. 백엔드 API 실행 (별도 터미널)

```bash
cd .. # 프로젝트 루트로 이동
pip install -e .[server]
uvicorn unified_analyzers.server.main:app --reload
```

## Vercel 배포

### 자동 배포

1. GitHub에 프로젝트 푸시
2. Vercel에서 프로젝트 import
3. 환경 변수 설정:
   - `NEXT_PUBLIC_API_URL`: 백엔드 API URL

### 수동 배포

```bash
npm install -g vercel
vercel
```

## 프로젝트 구조

```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx      # 레이아웃 (헤더, 푸터)
│   │   ├── page.tsx        # 메인 페이지
│   │   └── globals.css     # 전역 스타일
│   └── components/
│       ├── CodeScanner.tsx # 코드 에디터
│       ├── ResultsPanel.tsx # 결과 패널
│       └── types.ts        # TypeScript 타입
├── public/                 # 정적 파일
├── package.json
├── tailwind.config.js
├── next.config.js
└── vercel.json            # Vercel 설정
```

## 환경 변수

| 변수 | 설명 | 기본값 |
|------|------|--------|
| `NEXT_PUBLIC_API_URL` | 백엔드 API URL | `http://localhost:8000` |
| `NEXT_PUBLIC_SITE_URL` | 사이트 기본 URL (metadataBase) | `http://localhost:3000` |
| `NEXT_PUBLIC_EXTERNAL_FONTS` | (Optional) 외부 폰트 CDN 로딩 활성화 | `false` |

## 기술 스택

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Editor**: Monaco Editor
- **Deploy**: Vercel

## 개발 명령어

```bash
npm run dev      # 개발 서버
npm run build    # 프로덕션 빌드
npm run start    # 프로덕션 서버
npm run lint     # 린트 검사
```
