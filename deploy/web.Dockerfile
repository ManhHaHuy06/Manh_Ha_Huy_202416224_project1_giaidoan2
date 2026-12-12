FROM node:24-bookworm-slim AS build
WORKDIR /crm
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
RUN npm ci --workspace @crm/web
COPY apps/web/ apps/web/
RUN npm run build --workspace @crm/web

FROM nginx:stable-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /crm/apps/web/dist /usr/share/nginx/html
