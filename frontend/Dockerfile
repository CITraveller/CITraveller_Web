# ── Build stage ───────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Build-time env args (Vite bakes them in at build time)
ARG VITE_API_BASE_URL
ARG VITE_WHATSAPP_NUMBER
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_WHATSAPP_NUMBER=$VITE_WHATSAPP_NUMBER

# Install dependencies first (layer caching)
COPY package*.json ./
RUN npm ci --prefer-offline

COPY . .

# Build production bundle
RUN npm run build

# Pre-compress JS/CSS/HTML assets with gzip for gzip_static serving
RUN find /app/dist -type f \( -name "*.js" -o -name "*.css" -o -name "*.html" -o -name "*.svg" -o -name "*.json" \) \
    -exec gzip -9 -k {} \;

# ── Production stage (Nginx) ──────────────────────────────────────────────────
FROM nginx:1.27-alpine

# Install brotli module for nginx (alpine package)
RUN apk add --no-cache nginx-mod-http-brotli 2>/dev/null || true

# Remove default nginx config
RUN rm /etc/nginx/conf.d/default.conf

COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets (including pre-compressed .gz files)
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
