FROM node:24-bookworm-slim AS build
WORKDIR /crm
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
RUN npm ci --workspace @crm/api
COPY apps/api/ apps/api/
RUN npm run build --workspace @crm/api
RUN npm prune --omit=dev --workspace @crm/api

FROM node:24-bookworm-slim
WORKDIR /crm
ENV NODE_ENV=production
COPY --from=build /crm/node_modules ./node_modules
COPY --from=build /crm/apps/api ./apps/api
USER node
EXPOSE 3210
CMD ["node", "apps/api/dist/main.js"]
