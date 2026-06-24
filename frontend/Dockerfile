FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG NEXT_PUBLIC_API_URL
ARG SECURITYSCANNER_BACKEND_URL
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_EXTERNAL_FONTS

ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV SECURITYSCANNER_BACKEND_URL=$SECURITYSCANNER_BACKEND_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_EXTERNAL_FONTS=$NEXT_PUBLIC_EXTERNAL_FONTS

RUN npm run build

FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
ARG SECURITYSCANNER_BACKEND_URL
ENV SECURITYSCANNER_BACKEND_URL=$SECURITYSCANNER_BACKEND_URL

COPY --from=builder /app/package.json /app/package-lock.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/next.config.js ./next.config.js
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next

EXPOSE 3000
CMD ["npm", "run", "start", "--", "-p", "3000"]
