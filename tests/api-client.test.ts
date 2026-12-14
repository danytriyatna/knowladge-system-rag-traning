import { describe, expect, it } from "vitest";
import { readInsightApiJson, SessionExpiredError } from "../lib/api-client";

describe("readInsightApiJson frontend API guard", () => {
  it("parses valid JSON responses", async () => {
    const res = new Response(JSON.stringify({ ok: true, count: 3 }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
    const data = await readInsightApiJson(res, "Fallback");
    expect(data).toEqual({ ok: true, count: 3 });
  });

  it("throws SessionExpiredError and triggers redirect callback on HTTP 401 with HTML WAF body", async () => {
    let redirected = 0;
    const res = new Response("<!doctype html><html><body>WAF 401</body></html>", {
      status: 401,
      headers: { "content-type": "text/html" },
    });

    await expect(
      readInsightApiJson(res, "Fallback", {
        onUnauthorized: () => {
          redirected += 1;
        },
      }),
    ).rejects.toBeInstanceOf(SessionExpiredError);
    expect(redirected).toBe(1);
  });

  it("throws readable error instead of SyntaxError when proxy/WAF returns HTML 502/403", async () => {
    const html502 = new Response("<!doctype html><html>502 Bad Gateway</html>", {
      status: 502,
      headers: { "content-type": "text/html" },
    });
    await expect(
      readInsightApiJson(html502, "Gagal memulai sinkronisasi"),
    ).rejects.toThrow(/gangguan\/timeout \(HTTP 502\)/);

    const html403 = new Response("<!doctype html><html>WAF Blocked</html>", {
      status: 403,
      headers: { "content-type": "text/html" },
    });
    await expect(
      readInsightApiJson(html403, "Gagal memulai sinkronisasi"),
    ).rejects.toThrow(/WAF \(HTTP 403\)/);
  });

  it("treats redirected /login HTML response as SessionExpiredError", async () => {
    let redirected = 0;
    const fakeRedirectedRes = {
      status: 200,
      ok: true,
      redirected: true,
      url: "https://jurnalpermukiman.pu.go.id/insight/login",
      headers: new Headers({ "content-type": "text/html" }),
      text: async () => "<!doctype html><html>Login</html>",
    } as unknown as Response;

    await expect(
      readInsightApiJson(fakeRedirectedRes, "Fallback", {
        onUnauthorized: () => {
          redirected += 1;
        },
      }),
    ).rejects.toBeInstanceOf(SessionExpiredError);
    expect(redirected).toBe(1);
  });
});
