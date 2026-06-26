# 1단계: 의존성 설치 (Deps)
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# 패키지 매니저 파일 복사 (pnpm이나 yarn을 쓰시면 해당 lock 파일을 넣으세요)
COPY package.json package-lock.json* ./
RUN npm ci

# 2단계: 프로젝트 빌드 (Builder)
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

COPY .env* ./

# Next.js 빌드 진행
RUN npm run build

# 3단계: 최종 실행 이미지 (Runner)
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
# 빌드 타임의 텔레메트리 수집 비활성화 (선택)
ENV NEXT_TELEMETRY_DISABLED=1

# 보안을 위해 root가 아닌 별도 유저로 실행
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# 빌드 결과물 중 standalone 실행에 필요한 파일들만 쏙 골라서 복사
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

# Next.js 3000번 포트 개방 및 환경변수 설정
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# standalone 모드는 node server.js로 실행합니다.
CMD ["node", "server.js"]
