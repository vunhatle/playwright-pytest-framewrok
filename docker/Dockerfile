# Multi-stage build cho Playwright Automation Project
# Stage 1: Builder
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build application
RUN npm run build

# Stage 2: Runtime
FROM node:18-alpine

WORKDIR /app

# Install Playwright dependencies
RUN apk add --no-cache \
    chromium \
    firefox \
    webkit \
    bash \
    curl \
    git

# Create non-root user
RUN addgroup -g 1001 -S appuser && \
    adduser -u 1001 -S appuser -G appuser

# Copy built app từ builder stage
COPY --from=builder --chown=appuser:appuser /app/node_modules ./node_modules
COPY --from=builder --chown=appuser:appuser /app/dist ./dist
COPY --from=builder --chown=appuser:appuser /app/package*.json ./
COPY --from=builder --chown=appuser:appuser /app/playwright.config.ts ./
COPY --from=builder --chown=appuser:appuser /app/tests ./tests
COPY --from=builder --chown=appuser:appuser /app/config ./config
COPY --from=builder --chown=appuser:appuser /app/fixtures ./fixtures
COPY --from=builder --chown=appuser:appuser /app/utils ./utils
COPY --from=builder --chown=appuser:appuser /app/constants ./constants

# Switch to non-root user
USER appuser

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD node -e "console.log('ok')" || exit 1

# Run Playwright tests
ENTRYPOINT ["npx", "playwright", "test"]
CMD ["--headed"]

# Metadata
LABEL maintainer="DevOps Team"
LABEL description="Playwright Automation Testing"
LABEL version="1.0"
