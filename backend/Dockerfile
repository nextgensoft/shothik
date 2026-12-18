# ─── Stage 1: deps ────────────────────────────────────────────────────────────
FROM node:20-alpine AS deps

# openssl is required by Prisma's query engine on Alpine (musl libc)
RUN apk add --no-cache openssl

WORKDIR /app

COPY package.json package-lock.json ./
COPY prisma/schema.prisma ./prisma/schema.prisma

RUN npm ci --frozen-lockfile

# ─── Stage 2: build ───────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

RUN apk add --no-cache openssl

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma client (includes all binaryTargets from schema.prisma)
RUN npx prisma generate

# Compile TypeScript → dist/
RUN npm run build

# ─── Stage 3: prod deps only ──────────────────────────────────────────────────
FROM node:20-alpine AS prod-deps

RUN apk add --no-cache openssl

WORKDIR /app

COPY package.json package-lock.json ./
COPY prisma/schema.prisma ./prisma/schema.prisma

# tsx is a prod dep (needed to run prisma/seed.ts at container startup)
RUN npm ci --frozen-lockfile --omit=dev

# Regenerate Prisma client against the prod node_modules
RUN npx prisma generate

# ─── Stage 4: runner (final image) ────────────────────────────────────────────
FROM node:20-alpine AS runner

# openssl required at runtime by Prisma
RUN apk add --no-cache openssl

# Security: run as non-root
RUN addgroup --system --gid 1001 nodejs && \
    adduser  --system --uid 1001 --ingroup nodejs appuser

WORKDIR /app

COPY --from=prod-deps --chown=appuser:nodejs /app/node_modules ./node_modules
COPY --from=builder   --chown=appuser:nodejs /app/dist         ./dist
COPY --from=builder   --chown=appuser:nodejs /app/prisma       ./prisma
COPY --chown=appuser:nodejs package.json ./

USER appuser

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

# 1. Apply pending migrations (idempotent)
# 2. Seed reference/lookup data (idempotent upserts — safe on every restart)
# 3. Start the API server
CMD ["sh", "-c", "npx prisma migrate deploy && npx prisma db seed && node dist/server.js"]
