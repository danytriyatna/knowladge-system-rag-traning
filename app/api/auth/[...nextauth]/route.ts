import { NextRequest } from "next/server";
import { handlers } from "@/auth";
import { withInsightBasePath } from "@/lib/base-path";

function withAuthSubpath(req: NextRequest): NextRequest {
  const url = new URL(req.url);
  const prefixedPath = withInsightBasePath(url.pathname);
  if (prefixedPath === url.pathname) {
    return req;
  }
  url.pathname = prefixedPath;
  return new NextRequest(url, req);
}

export function GET(req: NextRequest) {
  return handlers.GET(withAuthSubpath(req));
}

export function POST(req: NextRequest) {
  return handlers.POST(withAuthSubpath(req));
}
