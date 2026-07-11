FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# `sharp` is a native module — output tracing can miss/mismatch its binary,
# so we install it explicitly in this (runner) stage to guarantee it matches
# the container's actual architecture. Without this, next/image requests
# return 500s and every project screenshot shows up broken.
RUN npm install sharp

EXPOSE 3000
CMD ["node", "server.js"]
