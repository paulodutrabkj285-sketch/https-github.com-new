export const PROMOCAO_ELEVADOR = "combo-elevador-site-v1";
export const VALOR_UNITARIO_ELEVADOR = 75;

export function calcularPrecoElevador(quantidade: number) {
  if (!Number.isSafeInteger(quantidade) || quantidade < 1) {
    throw new Error("Quantidade de ingressos inválida.");
  }
  const desconto = Math.floor(quantidade / 2) * 30;
  return {
    valorUnitario: VALOR_UNITARIO_ELEVADOR,
    valorSubtotal: quantidade * VALOR_UNITARIO_ELEVADOR,
    desconto,
    valorTotal: quantidade * VALOR_UNITARIO_ELEVADOR - desconto,
    promocao: PROMOCAO_ELEVADOR,
  };
}

// Pedidos anteriores à promoção e de parceiros mantêm seus valores contratados.
export function valorPromocionalValido(pedido: {
  tipo?: string; origem?: string; promocao?: string;
  quantidade: number; valorTotal: number;
}) {
  if (pedido.promocao !== PROMOCAO_ELEVADOR) return true;
  return pedido.tipo === "elevador" && pedido.origem === "site" &&
    Number.isSafeInteger(pedido.quantidade) && pedido.quantidade > 0 &&
    pedido.valorTotal === calcularPrecoElevador(pedido.quantidade).valorTotal;
}

export const PROMOCAO_PARQUE_ELEVADOR = "combo-parque-elevador-site-v1";

// Só identifica o novo produto. Autorização e assinatura são verificadas no servidor.
export function comboParqueElevadorAtivo(pedido: {
  promocao?: string; origem?: string; cortesia?: boolean; tipo?: string;
  quantidadeParque?: number; quantidadeElevador?: number;
}) {
  return pedido.promocao === PROMOCAO_PARQUE_ELEVADOR &&
    pedido.origem === "site" && !pedido.cortesia && pedido.tipo === "carrinho" &&
    Number.isSafeInteger(pedido.quantidadeParque) &&
    Number(pedido.quantidadeParque) > 0 &&
    pedido.quantidadeParque === pedido.quantidadeElevador;
}


// Janelas temporárias em horário civil de Urubici.
const INICIO_MANUTENCAO_ANTERIOR = "2026-12-07";
export const INICIO_REABERTURA_ELEVADOR = "2026-12-09";
export const DATA_LIMITE_ELEVADOR = "2026-12-13";
export const INICIO_BLOQUEIO_ELEVADOR = "2026-12-14";
export const AVISO_MANUTENCAO_ELEVADOR = "O Elevador Panorâmico tem funcionamento temporário de 9 a 13/12/2026. A partir de 14/12, entra em manutenção e as vendas do Elevador e do combo Parque + Elevador ficam suspensas até nova liberação. O Parque Mundo Novo permanece aberto normalmente.";
export const AVISO_DATA_ELEVADOR = "O Elevador Panorâmico só pode ser comprado para uma visita de hoje até 13/12/2026. A partir de 14/12, o Elevador estará em manutenção. O Parque segue aberto.";
export const DATA_ELEVADOR_JANELA_EXTRA = "2026-12-14";
const INICIO_ELEVADOR_JANELA_EXTRA = Date.parse("2026-12-14T09:19:25-03:00");
export const FIM_ELEVADOR_JANELA_EXTRA = Date.parse("2026-12-14T17:30:00-03:00");
const VERSAO_ELEVADOR_JANELA_EXTRA = "2026-12-14-somente-hoje";
export const AVISO_ELEVADOR_JANELA_EXTRA = "Em 14/12, o Elevador e o combo Parque + Elevador estão à venda somente para visita no mesmo dia. O acesso ao Elevador encerra às 17h30. Depois desse horário, as vendas voltam a ficar suspensas.";
export const DATA_INDISPONIVEL_ELEVADOR_JANELA_EXTRA = "O Elevador e o combo Parque + Elevador só podem ser comprados para visita em 14/12, até as 17h30.";
export const CIENCIA_ELEVADOR_JANELA_EXTRA = "Estou ciente de que o acesso ao Elevador deste pedido é somente para 14/12/2026, até as 17h30. A validade do ingresso do Parque não muda e meus direitos de reagendamento e reembolso são preservados.";

// Reabertura de 22/12 encerrada após nova parada informada pela operação em 23/12.
export const INICIO_REABERTURA_DEFINITIVA_ELEVADOR = Date.parse("2026-12-22T19:28:17-03:00");
export const INICIO_NOVA_SUSPENSAO_ELEVADOR = Date.parse("2026-12-23T09:41:46-03:00");
// Nova reabertura confirmada pela operação em 29/12/2026.
export const INICIO_REABERTURA_29_DEZ_ELEVADOR = Date.parse("2026-12-29T10:36:54-03:00");
export const INICIO_SUSPENSAO_29_DEZ_ELEVADOR = Date.parse("2026-12-29T13:02:52-03:00");
// Reabertura confirmada novamente pela operação em 30/12/2026.
export const INICIO_REABERTURA_30_DEZ_ELEVADOR = Date.parse("2026-12-30T08:30:39-03:00");
export const AVISO_NOVA_SUSPENSAO_ELEVADOR = "Vendas do Elevador Panorâmico e do combo Parque + Elevador temporariamente suspensas. O Parque Mundo Novo permanece aberto normalmente.";
export const AVISO_REABERTURA_ELEVADOR = "O Elevador Panorâmico voltou a funcionar! Garanta seu ingresso e descubra uma vista inesquecível da Cascata do Avencal.";
export const AVISO_DATA_REABERTURA_ELEVADOR = "Escolha uma data de visita válida, a partir de hoje e dentro da validade do ingresso.";
export function elevadorReaberto(agora = new Date()) {
  return (agora.getTime() >= INICIO_REABERTURA_DEFINITIVA_ELEVADOR && agora.getTime() < INICIO_NOVA_SUSPENSAO_ELEVADOR) || (agora.getTime() >= INICIO_REABERTURA_29_DEZ_ELEVADOR && agora.getTime() < INICIO_SUSPENSAO_29_DEZ_ELEVADOR) || agora.getTime() >= INICIO_REABERTURA_30_DEZ_ELEVADOR;
}

export function janelaExcepcionalElevador(agora = new Date()) {
  const hora = agora.getTime();
  return hora >= INICIO_ELEVADOR_JANELA_EXTRA && hora < FIM_ELEVADOR_JANELA_EXTRA;
}

export function avisoElevador(agora = new Date()) {
  if ((agora.getTime() >= INICIO_SUSPENSAO_29_DEZ_ELEVADOR && agora.getTime() < INICIO_REABERTURA_30_DEZ_ELEVADOR) || (agora.getTime() >= INICIO_NOVA_SUSPENSAO_ELEVADOR && agora.getTime() < INICIO_REABERTURA_29_DEZ_ELEVADOR)) return AVISO_NOVA_SUSPENSAO_ELEVADOR;
  if (elevadorReaberto(agora)) return AVISO_REABERTURA_ELEVADOR;
  if (janelaExcepcionalElevador(agora)) return AVISO_ELEVADOR_JANELA_EXTRA;
  if (agora.getTime() >= FIM_ELEVADOR_JANELA_EXTRA) return "O Elevador Panorâmico já está em manutenção e voltará a funcionar em breve. As demais atrações do Parque Mundo Novo permanecem abertas normalmente. A venda de ingressos para o Elevador e para o combo Parque + Elevador segue suspensa até a reabertura.";
  return AVISO_MANUTENCAO_ELEVADOR;
}

export function avisoDataElevador(agora = new Date()) {
  if ((agora.getTime() >= INICIO_SUSPENSAO_29_DEZ_ELEVADOR && agora.getTime() < INICIO_REABERTURA_30_DEZ_ELEVADOR) || (agora.getTime() >= INICIO_NOVA_SUSPENSAO_ELEVADOR && agora.getTime() < INICIO_REABERTURA_29_DEZ_ELEVADOR)) return AVISO_NOVA_SUSPENSAO_ELEVADOR;
  return elevadorReaberto(agora) ? AVISO_DATA_REABERTURA_ELEVADOR : janelaExcepcionalElevador(agora) ? DATA_INDISPONIVEL_ELEVADOR_JANELA_EXTRA : AVISO_DATA_ELEVADOR;
}

export function dataLimiteElevador(agora = new Date()) {
  return elevadorReaberto(agora) ? validadeElevadorCivil(hojeNoParque(agora)) : janelaExcepcionalElevador(agora) ? DATA_ELEVADOR_JANELA_EXTRA : DATA_LIMITE_ELEVADOR;
}

export function vendasElevadorSuspensasParaParceiros(agora = new Date()) {
  if (elevadorReaberto(agora)) return false;
  const hoje = hojeNoParque(agora);
  return hoje < INICIO_REABERTURA_ELEVADOR || hoje >= INICIO_BLOQUEIO_ELEVADOR;
}
export function vendasElevadorSuspensas(agora = new Date()) {
  return !janelaExcepcionalElevador(agora) && vendasElevadorSuspensasParaParceiros(agora);
}
export function dataVisitaElevadorDisponivelParaParceiros(data: unknown, agora = new Date()) {
  if (typeof data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data) || !dataCivilConsulta(data)) return false;
  const hoje = hojeNoParque(agora);
  return !vendasElevadorSuspensasParaParceiros(agora) && data >= hoje && data <= dataLimiteElevador(agora);
}
export function dataVisitaElevadorDisponivel(data: unknown, agora = new Date()) {
  return janelaExcepcionalElevador(agora) ? data === DATA_ELEVADOR_JANELA_EXTRA :
    dataVisitaElevadorDisponivelParaParceiros(data, agora);
}
export const VERSAO_MANUTENCAO_ELEVADOR = "2026-11-28-v1";
export const TEXTO_CIENCIA_ELEVADOR = "Estou ciente de que o Elevador Panorâmico poderá estar indisponível na data escolhida. Posso utilizar o acesso ao elevador quando estiver em funcionamento, dentro de 12 meses da compra. A validade do ingresso do Parque não muda e meus direitos de reagendamento e reembolso são preservados.";
export const VERSAO_REABERTURA_ELEVADOR = "2026-12-22-v1";
export const TEXTO_CIENCIA_REABERTURA_ELEVADOR = "Estou ciente de que o ingresso do Elevador Panorâmico tem validade de 12 meses a partir da compra. O acesso depende do funcionamento da atração. A validade do ingresso do Parque e meus direitos de reagendamento e reembolso são preservados.";
export const AVISO_ACEITE_ELEVADOR = "Leia e aceite o aviso de funcionamento do Elevador Panorâmico antes de continuar.";
export function textoCienciaElevador(agora = new Date()) {
  return elevadorReaberto(agora) ? TEXTO_CIENCIA_REABERTURA_ELEVADOR : janelaExcepcionalElevador(agora) ? CIENCIA_ELEVADOR_JANELA_EXTRA : TEXTO_CIENCIA_ELEVADOR;
}
export function dadosCienciaElevador(dataVisita: string, agora = new Date()) {
  if (dataVisita === DATA_ELEVADOR_JANELA_EXTRA && janelaExcepcionalElevador(agora)) {
    return { aceiteManutencaoElevador: true, aceiteManutencaoElevadorEm: agora.toISOString(),
      aceiteManutencaoElevadorData: dataVisita, aceiteManutencaoElevadorVersao: VERSAO_ELEVADOR_JANELA_EXTRA,
      aceiteManutencaoElevadorTexto: CIENCIA_ELEVADOR_JANELA_EXTRA, validadeElevadorMeses: 0 };
  }
  return { aceiteManutencaoElevador: true, aceiteManutencaoElevadorEm: agora.toISOString(),
    aceiteManutencaoElevadorData: dataVisita, aceiteManutencaoElevadorVersao: elevadorReaberto(agora) ? VERSAO_REABERTURA_ELEVADOR : VERSAO_MANUTENCAO_ELEVADOR,
    aceiteManutencaoElevadorTexto: elevadorReaberto(agora) ? TEXTO_CIENCIA_REABERTURA_ELEVADOR : TEXTO_CIENCIA_ELEVADOR, validadeElevadorMeses: 12 };
}
export function cienciaElevadorValida(pedido: DadosElevadorManutencao) {
  if (pedido.aceiteManutencaoElevadorVersao === VERSAO_ELEVADOR_JANELA_EXTRA) {
    return pedido.aceiteManutencaoElevador === true && pedido.validadeElevadorMeses === 0 &&
      pedido.aceiteManutencaoElevadorTexto === CIENCIA_ELEVADOR_JANELA_EXTRA &&
      pedido.aceiteManutencaoElevadorData === DATA_ELEVADOR_JANELA_EXTRA &&
      (pedido.dataVisita || pedido.dataEntrada) === DATA_ELEVADOR_JANELA_EXTRA &&
      typeof pedido.aceiteManutencaoElevadorEm === "string" &&
      janelaExcepcionalElevador(new Date(pedido.aceiteManutencaoElevadorEm));
  }
  return pedido.aceiteManutencaoElevador === true &&
    ((pedido.aceiteManutencaoElevadorVersao === VERSAO_MANUTENCAO_ELEVADOR &&
      pedido.aceiteManutencaoElevadorTexto === TEXTO_CIENCIA_ELEVADOR) ||
     (pedido.aceiteManutencaoElevadorVersao === VERSAO_REABERTURA_ELEVADOR &&
      pedido.aceiteManutencaoElevadorTexto === TEXTO_CIENCIA_REABERTURA_ELEVADOR)) &&
    pedido.aceiteManutencaoElevadorData === (pedido.dataVisita || pedido.dataEntrada) &&
    typeof pedido.aceiteManutencaoElevadorEm === "string" &&
    Number.isFinite(Date.parse(pedido.aceiteManutencaoElevadorEm)) &&
    pedido.validadeElevadorMeses === 12;
}
export function validadeElevadorCivil(compra: unknown, meses = 12): string {
  const base = dataCivilConsulta(compra);
  if (!base) return "";
  const d = new Date(base + "T12:00:00Z");
  const dia = d.getUTCDate();
  d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + meses);
  const ultimo = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(dia, ultimo));
  return d.toISOString().slice(0, 10);
}
export function prazoPedidoElevadorHoje(pedido: DadosElevadorManutencao) {
  return pedido.aceiteManutencaoElevadorVersao === VERSAO_ELEVADOR_JANELA_EXTRA && cienciaElevadorValida(pedido) ?
    FIM_ELEVADOR_JANELA_EXTRA : undefined;
}
export function validadeNovaElevador(pedido: DadosConsultaElevador) {
  if (prazoPedidoElevadorHoje(pedido)) return DATA_ELEVADOR_JANELA_EXTRA;
  if (pedido.validadeElevadorMeses !== 12 || ![VERSAO_MANUTENCAO_ELEVADOR, VERSAO_REABERTURA_ELEVADOR].includes(String(pedido.aceiteManutencaoElevadorVersao))) return "";
  return validadeElevadorCivil(pedido.createdAt);
}
export function ingressoNovoElevadorExpirado(pedido: DadosConsultaElevador, agora = new Date()) {
  const prazoHoje = prazoPedidoElevadorHoje(pedido);
  if (prazoHoje) return agora.getTime() >= prazoHoje;
  const validade = validadeNovaElevador(pedido);
  return Boolean(validade && hojeNoParque(agora) > validade);
}

export function dataElevadorBloqueada(data: unknown) {
  return typeof data === "string" && /^\d{4}-\d{2}-\d{2}$/.test(data) && ((data >= INICIO_BLOQUEIO_ELEVADOR && data < "2026-12-22") || (data >= "2026-12-23" && data < "2026-12-30"));
}

export function hojeNoParque(agora = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(agora);
}

export type DadosElevadorManutencao = {
  tipo?: unknown; produto?: unknown; quantidade?: unknown;
  quantidadeElevador?: unknown; qtdElevador?: unknown; elevador?: unknown;
  codigoIngressoElevador?: unknown; qrCodeIngressoElevador?: unknown;
  itensCarrinho?: unknown; dataVisita?: unknown; dataEntrada?: unknown;
  reservaAgenciaId?: unknown; origem?: unknown; agenciaId?: unknown; cortesia?: unknown;
  aceiteManutencaoElevador?: unknown; aceiteManutencaoElevadorEm?: unknown; aceiteManutencaoElevadorData?: unknown;
  aceiteManutencaoElevadorVersao?: unknown; aceiteManutencaoElevadorTexto?: unknown; validadeElevadorMeses?: unknown;
};

export function quantidadeElevadorNoPedido(pedido: DadosElevadorManutencao): number | null {
  const quantidadeValida = (v: unknown) => {
    const n = Number(v);
    return Number.isSafeInteger(n) && n > 0 ? n : 0;
  };
  const itens = Array.isArray(pedido.itensCarrinho) ? pedido.itensCarrinho : [];
  const itensElevador = itens.filter((item) => item && (item.tipo === "elevador" || String(item.produto || "").toLowerCase().includes("elevador")));
  const avulso = String(pedido.tipo || "").toLowerCase() === "elevador" ||
    String(pedido.produto || "").trim().toLowerCase() === "elevador panorâmico";
  const produtoComElevador = String(pedido.produto || "").toLowerCase().includes("elevador");
  const quantidade = Math.max(quantidadeValida(pedido.quantidadeElevador), quantidadeValida(pedido.qtdElevador),
    itensElevador.reduce((soma, item) => soma + quantidadeValida(item.quantidade), 0),
    avulso && String(pedido.tipo || "").toLowerCase() !== "carrinho" ? quantidadeValida(pedido.quantidade) : 0);
  if (quantidade > 0) return quantidade;
  // null significa que há elevador, mas a quantidade do registro é desconhecida.
  return produtoComElevador || avulso || pedido.elevador === true || pedido.codigoIngressoElevador || pedido.qrCodeIngressoElevador || itensElevador.length ? null : 0;
}

export function pedidoElevadorBloqueado(pedido: DadosElevadorManutencao, agora = new Date()) {
  if (quantidadeElevadorNoPedido(pedido) === 0) return false;
  const data = pedido.dataVisita || pedido.dataEntrada;
  if (!dataVisitaElevadorDisponivel(data, agora)) return true;
  if (janelaExcepcionalElevador(agora)) {
    return pedido.origem !== "site" || Boolean(pedido.reservaAgenciaId || pedido.agenciaId || pedido.cortesia) ||
      !prazoPedidoElevadorHoje(pedido);
  }
  if (pedido.origem === "parceiro" || pedido.reservaAgenciaId || pedido.agenciaId || pedido.cortesia === true) return false;
  return (pedido.validadeElevadorMeses === 12 || pedido.aceiteManutencaoElevador === true)
    && !cienciaElevadorValida(pedido);
}


export type DadosConsultaElevador = DadosElevadorManutencao & {
  createdAt?: unknown; statusOperacional?: unknown; statusPagamento?: unknown;
  quantidadeParque?: unknown; elevadorValidado?: unknown; elevadorQuantidadeValidada?: unknown;
};

function dataCivilConsulta(valor: unknown): string {
  try {
    if (typeof valor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valor)) {
      const d = new Date(valor + "T12:00:00Z");
      return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === valor ? valor : "";
    }
    const objeto = valor as { toDate?: () => Date } | null;
    const d = typeof objeto?.toDate === "function" ? objeto.toDate() :
      typeof valor === "string" && valor.trim() ? new Date(valor) : null;
    return d && Number.isFinite(d.getTime()) ? hojeNoParque(d) : "";
  } catch { return ""; }
}

// Estimativa da política comercial; não altera nem substitui a validação do ingresso.
export function classificarAcessoManutencao(pedido: DadosConsultaElevador, reserva = false) {
  const quantidade = quantidadeElevadorNoPedido(pedido);
  if (quantidade === 0) return null;
  const visita = dataCivilConsulta(pedido.dataVisita || pedido.dataEntrada);
  const compra = reserva ? "" : dataCivilConsulta(pedido.createdAt);
  const base = compra || visita;
  const fim = base ? new Date(base + "T12:00:00Z") : null;
  if (fim) fim.setUTCMonth(fim.getUTCMonth() + 6);
  const validade = (!reserva && validadeNovaElevador(pedido)) || (fim ? fim.toISOString().slice(0, 10) : "");
  const tipo = String(pedido.tipo || "").toLowerCase();
  const produto = String(pedido.produto || "").toLowerCase();
  const operacional = String(pedido.statusOperacional || "").toLowerCase();
  const pagamento = String(pedido.statusPagamento || "").toLowerCase();
  const numeroUsado = Number(pedido.elevadorQuantidadeValidada);
  const acessoParque = reserva || ["ingresso", "parque", "idoso", "camping"].includes(tipo) ||
    Number(pedido.quantidadeParque) > 0 || (tipo !== "elevador" && /ingresso parque|parque \+|meia entrada idoso|camping/.test(produto));
  const usoLegado = !reserva && !acessoParque && operacional === "utilizado" && pedido.elevadorValidado !== true;
  let saldo: number | null = quantidade;
  if (Number.isSafeInteger(numeroUsado) && numeroUsado > 0) {
    saldo = quantidade === null ? null : Math.max(0, quantidade - numeroUsado);
  } else if (pedido.elevadorValidado === true || usoLegado) {
    saldo = 0;
  }
  if (saldo === 0 || pagamento === "reembolsado") return null;
  const bloqueado = ["cancelado", "bloqueado", "reembolsado", "cancelada", "bloqueada"].includes(operacional);
  // O validador exclusivo do elevador não verifica datas. Preservar também
  // os registros com prazo vencido ou incerto em uma categoria de revisão.
  const motivo = bloqueado ? "revisar_bloqueio" :
    !visita || !validade || validade < INICIO_MANUTENCAO_ANTERIOR ? "revisar_validade" :
    visita >= INICIO_MANUTENCAO_ANTERIOR ? "agendado" : "validade_aberta";
  return { quantidade, saldo, visita, validade, motivo } as const;
}
