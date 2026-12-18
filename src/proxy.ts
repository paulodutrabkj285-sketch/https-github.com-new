import { NextRequest, NextResponse } from "next/server";
import { sanitizarParametrosCheckout } from "./lib/privacidade-checkout";

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const limpo = sanitizarParametrosCheckout(url.searchParams);
  if (url.searchParams.toString() === limpo) return NextResponse.next();

  url.search = limpo;
  const resposta = NextResponse.redirect(url, 307);
  resposta.headers.set("Cache-Control", "private, no-store");
  resposta.headers.set("Referrer-Policy", "no-referrer");
  return resposta;
}
export const config = { matcher: ["/checkout/:path*"] };
