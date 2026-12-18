export const etapasCheckout = [
  "checkout_aberto", "escolheu_pix", "escolheu_cartao", "pix_exibido", "pix_copiado",
  "pix_prazo_encerrado", "pix_erro", "cartao_enviado", "cartao_recusado",
  "cartao_indisponivel", "cartao_erro", "pagamento_confirmado",
] as const;

export type EtapaCheckout = (typeof etapasCheckout)[number];

export function validarMetricaCheckout(dado: unknown) {
  if (!dado || typeof dado !== "object" || Array.isArray(dado)) return null;
  const chaves = Object.keys(dado);
  if (chaves.length !== 3 || !chaves.every(k => ["etapa", "client_id", "session_id"].includes(k))) return null;
  const { etapa, client_id, session_id } = dado as Record<string, unknown>;
  if (typeof etapa !== "string" || !etapasCheckout.some(e => e === etapa)) return null;
  if (typeof client_id !== "string" || !/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/.test(client_id)) return null;
  if (typeof session_id !== "number" || !Number.isSafeInteger(session_id) || session_id < 1700000000 || session_id > Math.floor(Date.now() / 1000) + 60) return null;
  return { client_id, events: [{ name: "pmn_" + etapa, params: { session_id, engagement_time_msec: 1 } }] };
}
