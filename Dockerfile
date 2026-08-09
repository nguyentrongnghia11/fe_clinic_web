# ==========================================
# Stage 1: Dependencies - Cài đặt thư viện
# ==========================================
FROM node:20-alpine AS deps
# libc6-compat cần thiết cho một số thư viện C++ native của Node.js (ví dụ sharp)
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Tận dụng Docker cache: Chỉ copy file quản lý package trước
COPY package.json package-lock.json ./
RUN npm ci

# ==========================================
# Stage 2: Builder - Build Next.js
# ==========================================
FROM node:20-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Khai báo ARG để nhận biến môi trường lúc build-time (Next.js public env)
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_API_BASE_URL
ARG API_BASE_URL
ARG NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL
ENV API_BASE_URL=$API_BASE_URL
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL

# Tắt telemetry của Next.js
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# ==========================================
# Stage 3: Runner - Môi trường chạy Production
# ==========================================
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# BẢO MẬT: Chạy container bằng non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Set quyền thư mục cache cho Next.js
RUN mkdir .next && chown nextjs:nodejs .next

# Chỉ copy những file tĩnh và file standalone đã được tối ưu từ stage builder
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Chuyển sang non-root user
USER nextjs

# Cấu hình Port theo yêu cầu
EXPOSE 3215
ENV PORT=3215
ENV HOSTNAME="0.0.0.0"

# Chạy server file do Next.js standalone tự sinh ra
CMD ["node", "server.js"]
