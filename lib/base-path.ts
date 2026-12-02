export const INSIGHT_BASE_PATH = "/insight";
export const INSIGHT_AUTH_BASE_PATH = `${INSIGHT_BASE_PATH}/api/auth`;

/**
 * Prefixes an app-relative URL path (e.g. `/api/...` or static asset `/...`)
 * with JP-Insight's Next.js `basePath` without double-prefixing.
 */
export function withInsightBasePath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === INSIGHT_BASE_PATH || normalized.startsWith(`${INSIGHT_BASE_PATH}/`)) {
    return normalized;
  }
  return `${INSIGHT_BASE_PATH}${normalized}`;
}

/**
 * Ensures an external origin or base URL includes the `/insight` subpath once.
 */
export function normalizeInsightPublicBaseUrl(rawUrl: string): string {
  const clean = rawUrl.trim().replace(/\/+$/, "");
  if (!clean) return "";
  return clean.endsWith(INSIGHT_BASE_PATH) ? clean : `${clean}${INSIGHT_BASE_PATH}`;
}
