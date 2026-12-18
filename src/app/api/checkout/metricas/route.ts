import { validarMetricaCheckout } from "@/lib/checkout-metricas";

let minuto = 0;
let recebidas = 0;

export async function POST(req: Request) {
  const id = process.env.CHECKOUT_METRICAS_GA_ID;
  const secret = process.env.CHECKOUT_METRICAS_GA_SECRET;
  const ate = Date.parse(process.env.CHECKOUT_METRICAS_ATE || "");
  if (process.env.VERCEL_ENV !== "production" || !id || !/^G-[A-Z0-9]+$/.test(id) || !secret || !(ate > Date.now())) {
    return new Response(null, { status: 204 });
  }
  const origin = req.headers.get("origin");
  // Alguns navegadores enviam Origin: null em POSTs com no-referrer.
  // Sec-Fetch-Site é controlado pelo navegador e continua obrigatório.
  if ((origin !== null && origin !== "null" && origin !== "https://www.parquemundonovooficial.com.br")
      || req.headers.get("sec-fetch-site") !== "same-origin"
      || req.headers.get("content-type") !== "application/json") {
    return new Response(null, { status: 403 });
  }
  const atual = Math.floor(Date.now() / 60000);
  if (atual !== minuto) { minuto = atual; recebidas = 0; }
  if (++recebidas > 120) return new Response(null, { status: 429 });
  const tamanho = Number(req.headers.get("content-length"));
  if (!Number.isInteger(tamanho) || tamanho < 1 || tamanho > 256) return new Response(null, { status: 413 });

  let evento;
  try {
    const corpo = await req.text();
    evento = validarMetricaCheckout(new TextEncoder().encode(corpo).length <= 256 ? JSON.parse(corpo) : null);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!evento) return new Response(null, { status: 400 });

  const url = new URL("https://www.google-analytics.com/mp/collect");
  url.searchParams.set("measurement_id", id);
  url.searchParams.set("api_secret", secret);
  try {
    const resposta = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(evento),
      cache: "no-store", signal: AbortSignal.timeout(2500),
    });
    return new Response(null, { status: resposta.ok ? 204 : 502 });
  } catch {
    return new Response(null, { status: 502 });
  }
}
