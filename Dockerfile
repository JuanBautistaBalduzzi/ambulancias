FROM node:20-alpine AS build
ARG CACHE_BUST=20261201
WORKDIR /app

COPY react-prototipo/package.json react-prototipo/package-lock.json ./
RUN npm ci

COPY react-prototipo/ ./
RUN npm run build

FROM node:20-alpine AS runtime

WORKDIR /app

COPY react-prototipo/package.json react-prototipo/package-lock.json ./
RUN npm ci --omit=dev

COPY --from=build /app/dist ./dist
COPY react-prototipo/server.js .

EXPOSE 8080

CMD ["node", "server.js"]
