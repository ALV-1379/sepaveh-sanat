FROM public.ecr.aws/docker/library/node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json backend/
COPY frontend frontend
RUN npm ci --workspace frontend --no-audit && npm run build

FROM ghcr.io/nginxinc/nginx-unprivileged:stable-alpine
COPY --chmod=644 infrastructure/nginx/frontend.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/dist /usr/share/nginx/html
