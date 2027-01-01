# DSA MONSTER API — production image.
# Node 22 + the toolchains the local sandbox judge needs (python3, gcc/g++, JDK) so Run/Submit/Trace work.
# Build from the REPOSITORY ROOT:  docker build -f apps/api/Dockerfile -t dsa-monster-api .

FROM node:22-bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY apps/mobile/package.json apps/mobile/package.json
# The api workspace postinstall runs `prisma generate`, so the schema must be present before npm ci.
COPY apps/api/prisma ./apps/api/prisma
# Install the root + api workspace only (skips the Expo/web dependency trees) and generate Prisma Client.
RUN npm ci --workspace apps/api --include-workspace-root --no-audit --no-fund
COPY apps/api ./apps/api
RUN npm run prisma:generate -w apps/api && npm run build -w apps/api

FROM node:22-bookworm-slim AS runtime
RUN apt-get update && apt-get install -y --no-install-recommends python3 gcc g++ default-jdk-headless openssl ca-certificates && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/prisma ./apps/api/prisma
# Brand assets (certificate PDF logo) must exist next to dist for server-side rendering.
COPY --from=build /app/apps/api/assets ./apps/api/assets
# Persistent certificate storage: mount a volume at /app/storage (or set CERT_STORAGE_DIR).
RUN mkdir -p /app/storage/certificates
VOLUME ["/app/storage"]
EXPOSE 4000
# The API reads DATABASE_URL, REDIS_URL, JWT_SECRET, WEB_ORIGIN, ADMIN_SETUP_SECRET ... from the host env.
CMD ["node", "apps/api/dist/main.js"]
