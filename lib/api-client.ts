import { withInsightBasePath } from "@/lib/base-path";

export class SessionExpiredError extends Error {
  constructor(
    message = "Sesi login Anda telah berakhir. Mengalihkan ke halaman masuk...",
  ) {
    super(message);
    this.name = "SessionExpiredError";
  }
}

export interface ReadApiJsonOptions {
  redirectOnUnauthorized?: boolean;
  onUnauthorized?: () => void;
}

function redirectToLogin(onUnauthorized?: () => void) {
  if (onUnauthorized) {
    onUnauthorized();
    return;
  }
  if (typeof window !== "undefined") {
    const loginPath = withInsightBasePath("/login?expired=1");
    if (!window.location.pathname.endsWith("/login")) {
      window.location.assign(loginPath);
    }
  }
}

function isLikelyHtmlResponse(contentType: string, rawText: string): boolean {
  if (
    contentType.includes("text/html") ||
    contentType.includes("application/xhtml")
  ) {
    return true;
  }
  const trimmed = rawText.trimStart().slice(0, 32).toLowerCase();
  return (
    trimmed.startsWith("<!doctype") ||
    trimmed.startsWith("<html") ||
    trimmed.startsWith("<head") ||
    trimmed.startsWith("<body")
  );
}

function formatNonJsonError(
  status: number,
  fallbackError: string,
  isHtml: boolean,
): string {
  if (status === 403) {
    return "Akses ditolak oleh server atau WAF (HTTP 403). Silakan muat ulang halaman dan coba lagi.";
  }
  if (status >= 500) {
    return `Server atau proxy sedang mengalami gangguan/timeout (HTTP ${status}). Silakan coba beberapa saat lagi.`;
  }
  if (isHtml) {
    return `${fallbackError} (Server mengembalikan halaman HTML, HTTP ${status}).`;
  }
  return `${fallbackError} (Respons server bukan JSON, HTTP ${status}).`;
}

/**
 * Guard terpusat pembaca respons API JP-Insight: menangani sesi habis (401 / redirect login)
 * serta respons HTML dari WAF/reverse-proxy agar tidak memunculkan error mentah JSON.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function readInsightApiJson<T = Record<string, any>>(
  res: Response,
  fallbackError = "Terjadi kesalahan saat menghubungi server.",
  options: ReadApiJsonOptions = {},
): Promise<T> {
  const { redirectOnUnauthorized = true, onUnauthorized } = options;
  const contentType = res.headers.get("content-type")?.toLowerCase() ?? "";
  const redirectedToLogin =
    res.redirected && typeof res.url === "string" && res.url.includes("/login");

  if (res.status === 401 || redirectedToLogin) {
    if (redirectOnUnauthorized) {
      redirectToLogin(onUnauthorized);
    }
    throw new SessionExpiredError(
      redirectOnUnauthorized
        ? "Sesi login Anda telah berakhir. Mengalihkan ke halaman masuk..."
        : "Sesi akses sudah tidak berlaku (HTTP 401). Silakan masuk kembali.",
    );
  }

  const rawText = await res.text();
  if (!rawText.trim()) {
    if (!res.ok) {
      throw new Error(`${fallbackError} (HTTP ${res.status}).`);
    }
    return {} as T;
  }

  try {
    return JSON.parse(rawText) as T;
  } catch {
    const isHtml = isLikelyHtmlResponse(contentType, rawText);
    throw new Error(formatNonJsonError(res.status, fallbackError, isHtml));
  }
}
