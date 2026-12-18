import { nomeMetricaCheckout, type EtapaCheckout } from "./checkout-metricas";

const FIM_PILOTO = Date.parse("2026-12-25T21:30:00Z");
type Gtag = (comando: "event", nome: string, dados: Record<string, string>) => void;

export function medirCheckout(pedidoId: string, etapa: EtapaCheckout, somenteIniciados = false) {
  try {
    const atual = window.location;
    if (Date.now() >= FIM_PILOTO || atual.hostname !== "www.parquemundonovooficial.com.br") return;
    if (!pedidoId || new URLSearchParams(atual.search).has("testeEfi")) return;
    const nome = nomeMetricaCheckout(etapa);
    if (!nome) return;
    const w = window as Window & { gtag?: Gtag; dataLayer?: unknown[] };
    // Igual ao snippet do GA: enfileira se a biblioteca ainda estiver carregando.
    w.dataLayer = w.dataLayer || [];
    const gtag = w.gtag ?? function () { w.dataLayer?.push(arguments); };
    const chave = "pmn.funil." + pedidoId; // identificador só local à aba.
    const salvo = sessionStorage.getItem(chave);
    if (!salvo && somenteIniciados) return;
    const etapas: EtapaCheckout[] = salvo ? JSON.parse(salvo) : [];
    if (etapas.includes(etapa)) return;
    etapas.push(etapa);
    sessionStorage.setItem(chave, JSON.stringify(etapas));
    gtag("event", nome, {
      send_to: "G-VHM3PVNY8B",
      page_location: "https://www.parquemundonovooficial.com.br/checkout/" +
        (etapa === "pagamento_confirmado" ? "sucesso" : "pagamento"),
      page_referrer: "",
      page_title: "Checkout Parque Mundo Novo",
    });
  } catch {
    // Métricas nunca devem interromper pagamento.
  }
}
