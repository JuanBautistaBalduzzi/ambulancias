FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:stable-alpine
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY set-dns-resolver.sh /docker-entrypoint.d/15-set-dns-resolver.sh
RUN chmod +x /docker-entrypoint.d/15-set-dns-resolver.sh
COPY dist /usr/share/nginx/html
EXPOSE 80
