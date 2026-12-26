# ── Build stage ───────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Build-time env args (Vite bakes them in at build time)
ARG VITE_API_BASE_URL
ARG VITE_WHATSAPP_NUMBER
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_WHATSAPP_NUMBER=$VITE_WHATSAPP_NUMBER

# Install Chromium for build-time prerendering of public & package SEO HTML
RUN apk add --no-cache chromium

# Install dependencies first (layer caching)
COPY package*.json ./
RUN npm ci --prefer-offline

COPY . .

# Build production bundle + prerender public & package routes into initial HTML
RUN CHROME_BIN=/usr/bin/chromium-browser npm run build:prerender || npm run build

# Pre-compress JS/CSS/HTML assets with gzip for gzip_static serving
RUN find /app/dist -type f \( -name "*.js" -o -name "*.css" -o -name "*.html" -o -name "*.svg" -o -name "*.json" \) \
    -exec gzip -9 -k {} \;

# ── Production stage (Nginx) ──────────────────────────────────────────────────
FROM nginx:1.27-alpine

# Install brotli module for nginx (alpine package)
RUN apk add --no-cache nginx-mod-http-brotli 2>/dev/null || true

# Remove default nginx config
RUN rm /etc/nginx/conf.d/default.conf && mkdir -p /etc/nginx/snippets

COPY nginx-security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets (including pre-compressed .gz files)
COPY --from=builder /app/dist /usr/share/nginx/html

# Create dedicated 404.html SPA shell so unknown URLs return real HTTP 404 + React NotFoundPage
RUN sed 's|<title>[^<]*</title>|<title>Page Not Found \| CITraveller</title><meta name="robots" content="noindex, follow" />|' \
    /usr/share/nginx/html/index.html > /usr/share/nginx/html/404.html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
