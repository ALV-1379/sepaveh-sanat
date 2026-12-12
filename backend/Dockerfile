FROM public.ecr.aws/docker/library/node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY frontend/package.json frontend/
COPY backend/package.json backend/
COPY infrastructure/scripts/install.sh /tmp/install.sh
RUN --mount=type=cache,id=sepaveh-npm,target=/root/.npm,sharing=locked sh /tmp/install.sh --workspace backend
COPY backend backend
RUN npm run generate -w backend

FROM public.ecr.aws/docker/library/node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node frontend/package.json frontend/
COPY --chown=node:node backend/package.json backend/
COPY infrastructure/scripts/install.sh /tmp/install.sh
RUN --mount=type=cache,id=sepaveh-npm,target=/root/.npm,sharing=locked sh /tmp/install.sh --omit=dev --workspace backend
COPY --chown=node:node backend backend
RUN mkdir /app/uploads && chown node:node /app/uploads
COPY --from=build /app/node_modules/.prisma node_modules/.prisma
USER node
EXPOSE 3000
CMD ["node", "backend/src/server.js"]
