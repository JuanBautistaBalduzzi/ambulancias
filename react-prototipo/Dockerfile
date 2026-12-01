FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:stable-alpine
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY dist /usr/share/nginx/html
RUN printf '#!/bin/sh\nset -e\nDNS=$(awk "/^nameserver/{print $2; exit}" /etc/resolv.conf)\nexport DNS_RESOLVER="${DNS:-8.8.8.8}"\necho "DNS_RESOLVER=$DNS_RESOLVER"\n' > /docker-entrypoint.d/15-set-dns-resolver.sh \
    && chmod +x /docker-entrypoint.d/15-set-dns-resolver.sh
EXPOSE 80
