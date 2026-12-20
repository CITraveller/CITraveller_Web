# ── Build stage ───────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .

# ── Production stage ──────────────────────────────────────────────────────────
FROM node:20-alpine

# Chromium + dependencies required by Puppeteer on Alpine
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont \
    font-noto \
    font-noto-emoji \
    && rm -rf /var/cache/apk/*

# Tell Puppeteer to use the system Chromium instead of downloading its own
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Run as non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
WORKDIR /app

# Copy only production deps + source
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app .

# Create uploads and logs directories with correct ownership
RUN mkdir -p uploads logs && chown -R appuser:appgroup uploads logs

USER appuser
EXPOSE 5000

# Use exec form so signals are properly forwarded
CMD ["node", "server.js"]
