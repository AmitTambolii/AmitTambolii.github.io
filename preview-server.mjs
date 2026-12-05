/**
 * Protected preview server for the AppJet review deployment.
 *
 * Behaviour
 * ---------
 *  - Every request requires HTTP Basic Authentication, checked before any file
 *    is resolved. That covers "/", client-side routes, JavaScript, CSS, images,
 *    fonts, sitemap.xml, sitemap.txt and the Google verification file.
 *  - The single exception is GET/HEAD /healthz, which answers with a minimal
 *    status object and no site content, so the platform readiness probe can
 *    confirm the process is serving without weakening the gate.
 *  - Credentials are read only from PREVIEW_USER / PREVIEW_PASS. If either is
 *    missing the process refuses to start: a misconfiguration produces no site,
 *    never an unprotected one.
 *
 * Nothing here logs, echoes or persists a credential. Standard library only, so
 * the project's dependencies and lockfile are untouched.
 */

import { createServer } from "node:http";
import { createHash, timingSafeEqual } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";

const HOST = "0.0.0.0";
const PORT = Number.parseInt(process.env.PORT ?? "3000", 10);
const ROOT = resolve(process.env.PREVIEW_ROOT ?? join(process.cwd(), "public"));
const REALM = "Amit Tamboli - protected preview";

const MIME = new Map(
  Object.entries({
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".map": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".avif": "image/avif",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".otf": "font/otf",
    ".txt": "text/plain; charset=utf-8",
    ".xml": "application/xml; charset=utf-8",
    ".webmanifest": "application/manifest+json",
    ".pdf": "application/pdf",
  }),
);

function refuseToStart(reason) {
  console.error(`[preview] ${reason}`);
  console.error(
    "[preview] Refusing to start. Set PREVIEW_USER and PREVIEW_PASS under " +
      "Settings -> Environment variables for this branch.",
  );
  process.exit(1);
}

// ---- Fail closed before anything is served -------------------------------
const previewUser = process.env.PREVIEW_USER ?? "";
const previewPass = process.env.PREVIEW_PASS ?? "";

if (previewUser.trim() === "" || previewPass === "") {
  refuseToStart("PREVIEW_USER and PREVIEW_PASS must both be set and non-empty.");
}

const EXPECTED = createHash("sha256")
  .update(`${previewUser}:${previewPass}`, "utf8")
  .digest();

try {
  const rootInfo = await stat(ROOT);
  if (!rootInfo.isDirectory()) {
    refuseToStart(`PREVIEW_ROOT is not a directory: ${ROOT}`);
  }
} catch {
  refuseToStart(`Static build not found at ${ROOT}.`);
}

// ---- Helpers -------------------------------------------------------------
function isAuthorized(headerValue) {
  if (typeof headerValue !== "string") return false;

  const separator = headerValue.indexOf(" ");
  if (separator < 1) return false;
  if (headerValue.slice(0, separator).toLowerCase() !== "basic") return false;

  const encoded = headerValue.slice(separator + 1).trim();
  if (encoded === "") return false;

  // Hashing both sides keeps the buffers equal length, so timingSafeEqual
  // cannot throw on malformed input and comparison stays constant time.
  const presented = createHash("sha256")
    .update(Buffer.from(encoded, "base64"))
    .digest();

  return timingSafeEqual(presented, EXPECTED);
}

function resolveInsideRoot(urlPath) {
  const candidate = resolve(join(ROOT, urlPath));
  if (candidate !== ROOT && !candidate.startsWith(ROOT + sep)) return null;
  return candidate;
}

async function fileOrNull(candidate) {
  try {
    const info = await stat(candidate);
    return info.isFile() ? info : null;
  } catch {
    return null;
  }
}

function sendText(res, status, text, extraHeaders = {}) {
  const body = `${text}\n`;
  res.writeHead(status, {
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...extraHeaders,
  });
  res.end(body);
}

// ---- Server --------------------------------------------------------------
const server = createServer(async (req, res) => {
  const method = req.method ?? "GET";

  let pathname;
  try {
    pathname = decodeURIComponent(
      new URL(req.url ?? "/", "http://localhost").pathname,
    );
  } catch {
    sendText(res, 400, "Bad request");
    return;
  }

  // Minimal, content-free liveness answer: the only unauthenticated endpoint.
  if (pathname === "/healthz") {
    if (method !== "GET" && method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD", "Cache-Control": "no-store" });
      res.end();
      return;
    }
    const body = JSON.stringify({ status: "ok" });
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Length": Buffer.byteLength(body),
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(method === "HEAD" ? undefined : body);
    return;
  }

  // Gate before any path resolution, so no asset can bypass authentication.
  if (!isAuthorized(req.headers.authorization)) {
    res.writeHead(401, {
      "WWW-Authenticate": `Basic realm="${REALM}", charset="UTF-8"`,
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Length": Buffer.byteLength("Authentication required.\n"),
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(method === "HEAD" ? undefined : "Authentication required.\n");
    return;
  }

  if (method !== "GET" && method !== "HEAD") {
    res.writeHead(405, {
      Allow: "GET, HEAD",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    res.end();
    return;
  }

  const target = resolveInsideRoot(pathname);
  if (target === null) {
    sendText(res, 403, "Forbidden");
    return;
  }

  let filePath = target;
  let info = await fileOrNull(filePath);

  // Single-page-app fallback for extensionless client routes (e.g. /experience).
  if (info === null && extname(pathname) === "") {
    filePath = join(ROOT, "index.html");
    info = await fileOrNull(filePath);
  }

  if (info === null) {
    sendText(res, 404, "Not found");
    return;
  }

  let body;
  try {
    body = await readFile(filePath);
  } catch {
    sendText(res, 500, "Internal error");
    return;
  }

  const isHashedAsset = pathname.startsWith("/assets/");
  res.writeHead(200, {
    "Content-Type":
      MIME.get(extname(filePath).toLowerCase()) ?? "application/octet-stream",
    "Content-Length": body.length,
    "Cache-Control": isHashedAsset
      ? "public, max-age=31536000, immutable"
      : "no-cache",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  res.end(method === "HEAD" ? undefined : body);
});

server.on("clientError", (_error, socket) => {
  if (socket.writable) {
    socket.end("HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n");
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[preview] listening on ${HOST}:${PORT}`);
  console.log(`[preview] serving ${ROOT} behind HTTP Basic Authentication`);
  console.log("[preview] unauthenticated endpoint: GET /healthz");
});

for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => {
    console.log(`[preview] ${signal} received, shutting down`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
