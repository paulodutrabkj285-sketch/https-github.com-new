import type { EtapaCheckout } from "./checkout-metricas";

type Contagem = { client_id: string; session_id: number; enviadas: EtapaCheckout[] };

export function medirCheckout(pedidoId: string, etapa: EtapaCheckout, somenteIniciados = false) {
  try {
    if (!pedidoId || new URLSearchParams(window.location.search).has("testeEfi")) return;
    // Esta chave é somente local; o ID do pedido nunca faz parte da requisição.
    const chave = "pmn.funil." + pedidoId;
    const salvo = sessionStorage.getItem(chave);
    if (!salvo && somenteIniciados) return;
    const dados: Contagem = salvo ? JSON.parse(salvo) : {
      client_id: crypto.randomUUID(), session_id: Math.floor(Date.now() / 1000), enviadas: [],
    };
    if (dados.enviadas.includes(etapa)) return;
    dados.enviadas.push(etapa);
    sessionStorage.setItem(chave, JSON.stringify(dados));
    void fetch("/api/checkout/metricas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ etapa, client_id: dados.client_id, session_id: dados.session_id }),
      cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true,
    }).catch(() => {});
  } catch {
    // Métricas são opcionais; nunca devem interromper a compra.
  }
}
