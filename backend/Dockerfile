FROM public.ecr.aws/docker/library/node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY frontend/package.json frontend/
COPY backend backend
RUN npm ci --workspace backend --no-audit && npm run generate -w backend

FROM public.ecr.aws/docker/library/node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node frontend/package.json frontend/
COPY --chown=node:node backend backend
RUN npm ci --omit=dev --workspace backend --no-audit && mkdir /app/uploads && chown node:node /app/uploads
COPY --from=build /app/node_modules/.prisma node_modules/.prisma
USER node
EXPOSE 3000
CMD ["node", "backend/src/server.js"]
