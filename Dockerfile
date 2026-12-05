# syntax=docker/dockerfile:1
#
# AppJet preview image for the portfolio site.
#
# Purpose: serve the existing Vite production build behind fail-closed HTTP
# Basic Authentication so the site can be reviewed before anything reaches
# GitHub Pages. This file adds no application code and changes no source.
#
# Stage 1 builds with the same toolchain the GitHub Actions workflows validate
# (Node 22 + `npm run build` -> dist/public). Stage 2 is a minimal Alpine runtime
# that contains only the built site and the auth gate.
#
# Credentials are NEVER baked into this image. They are supplied at runtime from
# AppJet Settings -> Environment variables as PREVIEW_USER and PREVIEW_PASS.

# ---------- Stage 1: production build ----------
FROM node:22-alpine AS build
WORKDIR /app

# Dependency layer first, so source-only changes reuse the npm cache.
COPY package.json package-lock.json ./
RUN npm ci

# Only what the Vite build actually resolves:
#   vite.config.ts   -> root=client/, outDir=dist/public
#   client/          -> app source; client/public/* is copied into the output
#   attached_assets/ -> the "@assets" alias used by client/src/components/layout/footer.tsx
COPY tsconfig.json vite.config.ts ./
COPY client ./client
COPY attached_assets ./attached_assets

RUN npm run build

# Fail the build (not the request) if any required public file is missing.
RUN set -eu; \
    for f in index.html favicon.png opengraph.jpg sitemap.xml sitemap.txt google91a91b9c28b72bf2.html; do \
      test -f "dist/public/$f" || { echo "build output missing dist/public/$f" >&2; exit 1; }; \
    done

# ---------- Stage 2: protected runtime ----------
FROM node:22-alpine AS runtime
RUN echo "os-refresh 2026-12-05" && apk upgrade --no-cache

ENV NODE_ENV=production
WORKDIR /app

# Built site only: no sources, no node_modules, no ZIP archives.
COPY --from=build --chown=node:node /app/dist/public ./public
COPY --chown=node:node preview-server.mjs ./preview-server.mjs

ENV PORT=3000
ENV PREVIEW_ROOT=/app/public
EXPOSE 3000

# Unprivileged runtime; the container needs no write access anywhere.
USER node

CMD ["node", "preview-server.mjs"]
