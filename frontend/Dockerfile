# Frontend Dockerfile
# Multi-stage build for optimized production image

# Stage 1: Build application
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci --frozen-lockfile

# Copy source code
COPY . .

# Build the application
# Pass build-time arguments for environment variables
ARG VITE_API_URL=http://localhost:3000
ARG VITE_SOCKET_URL=http://localhost:3000
ARG VITE_STRIPE_PUBLIC_KEY=pk_test_default

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_SOCKET_URL=$VITE_SOCKET_URL
ENV VITE_STRIPE_PUBLIC_KEY=$VITE_STRIPE_PUBLIC_KEY

RUN npm run build

# Stage 2: Serve application
FROM node:18-alpine

# Install a simple HTTP server
RUN npm install -g serve

WORKDIR /app

# Copy built application from builder
COPY --from=builder /app/dist ./dist

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:3001/ || exit 1

# Start server
CMD ["serve", "-s", "dist", "-l", "3001"]
