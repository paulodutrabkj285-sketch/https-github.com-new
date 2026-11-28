import { NextRequest, NextResponse } from "next/server";
import { lerNotificacaoPagbank, pagamentoPagbank } from "@/lib/pagbank-notificacao";
import { finalizarPagamento } from "@/lib/finalizar-pagamento";

export const runtime = "nodejs";
export async function POST(req: NextRequest) {
  if (!process.env.PAGBANK_TOKEN) return NextResponse.json({ ok: false, error: "Integração indisponível." }, { status: 503 });
  try {
    const raw = await req.text();
    const assinatura = req.headers.get("x-authenticity-token") || "";
    let body;
    try { body = lerNotificacaoPagbank(raw, assinatura); }
    catch { return NextResponse.json({ ok: false, error: "Notificação inválida." }, { status: 401 }); }
    const pedidoId = String(body?.reference_id || "").trim();
    if (!pedidoId) return NextResponse.json({ ok: false, error: "Pedido não informado." }, { status: 400 });
    const pagamento = pagamentoPagbank(body, pedidoId);
    if (!pagamento) return NextResponse.json({ ok: true, ignorado: true });
    const resultado = await finalizarPagamento({ pedidoId, formaPagamento: pagamento.forma, pagbankNotificacao: { raw, assinatura } });
    return NextResponse.json({ ok: resultado.ok, status: resultado.status }, { status: resultado.ok ? 200 : 503 });
  } catch {
    return NextResponse.json({ ok: false, error: "Não foi possível processar a notificação." }, { status: 503 });
  }
}
