FROM public.ecr.aws/docker/library/node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
COPY infrastructure/scripts/install.sh /tmp/install.sh
RUN --mount=type=cache,id=sepaveh-npm,target=/root/.npm,sharing=locked sh /tmp/install.sh --workspace frontend
COPY frontend frontend
RUN npm run build

FROM ghcr.io/nginxinc/nginx-unprivileged:stable-alpine
COPY --chmod=644 infrastructure/nginx/frontend.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/dist /usr/share/nginx/html
