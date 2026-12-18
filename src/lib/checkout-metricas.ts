export const etapasCheckout = [
  "checkout_aberto", "escolheu_pix", "escolheu_cartao", "pix_exibido", "pix_copiado",
  "pix_prazo_encerrado", "pix_erro", "cartao_enviado", "cartao_recusado",
  "cartao_indisponivel", "cartao_erro", "pagamento_confirmado",
] as const;

export type EtapaCheckout = (typeof etapasCheckout)[number];


export function nomeMetricaCheckout(dado: string) {
  return etapasCheckout.some(e => e === dado) ? "pmn_" + dado : null;
}
