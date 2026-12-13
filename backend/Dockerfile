# ---- build ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# prisma.config.ts exige DATABASE_URL; no build só geramos o client
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build npx prisma generate && npm run build
# só dependências de produção: tira da imagem final as ferramentas de dev (typescript,
# vitest, socket.io-client) — é nelas que o Trivy acha as vulnerabilidades de app.
RUN npm prune --omit=dev --no-audit --no-fund \
 && rm -rf node_modules/typescript node_modules/@typescript

# ---- runtime ----
FROM node:22-alpine
# correção da Esteira QA: o npm da imagem base não vai para produção
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /opt/yarn-* \
    /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/package*.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/prisma.config.ts ./
USER node
EXPOSE 3333
# aplica migrations pendentes e sobe a API
CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && node dist/server.js"]
