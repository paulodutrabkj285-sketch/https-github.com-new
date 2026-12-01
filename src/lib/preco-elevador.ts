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

export const PROMOCAO_ELEVADOR_ATUAL = "elevador-inteira-2mais-v2";
export const MEIA_ENTRADA_ELEVADOR = "elevador-meia-entrada-v1";
export const VALOR_MEIA_ENTRADA_ELEVADOR = 37.5;
export const PRODUTO_MEIA_ENTRADA_ELEVADOR = "Elevador Panorâmico - Meia Entrada";

export function calcularPrecoElevadorAtual(quantidade: number, meiaEntrada = false) {
  if (!Number.isSafeInteger(quantidade) || quantidade < 1) throw new Error("Quantidade de ingressos inválida.");
  const valorUnitario = meiaEntrada ? VALOR_MEIA_ENTRADA_ELEVADOR : VALOR_UNITARIO_ELEVADOR;
  const valorSubtotal = quantidade * valorUnitario;
  const desconto = !meiaEntrada && quantidade >= 2 ? quantidade * 15 : 0;
  return { valorUnitario, valorSubtotal, desconto, valorTotal: valorSubtotal - desconto,
    promocao: meiaEntrada ? MEIA_ENTRADA_ELEVADOR : PROMOCAO_ELEVADOR_ATUAL };
}

// Pedidos anteriores à promoção e de parceiros mantêm seus valores contratados.
export function valorPromocionalValido(pedido: {
  tipo?: string; origem?: string; promocao?: string; produto?: string; cortesia?: boolean; aceiteManutencaoElevadorVersao?: string;
  quantidade: number; valorTotal: number;
}) {
  const meia = pedido.promocao === MEIA_ENTRADA_ELEVADOR;
  const inteiraAtual = pedido.promocao === PROMOCAO_ELEVADOR_ATUAL;
  if (meia || inteiraAtual || pedido.produto === PRODUTO_MEIA_ENTRADA_ELEVADOR) {
    if (pedido.tipo !== "elevador" || pedido.origem !== "site" || pedido.cortesia ||
      !Number.isSafeInteger(pedido.quantidade) || pedido.quantidade < 1 ||
      (meia ? pedido.produto !== PRODUTO_MEIA_ENTRADA_ELEVADOR : !inteiraAtual || pedido.produto !== "Elevador Panorâmico")) return false;
    return pedido.valorTotal === calcularPrecoElevadorAtual(pedido.quantidade, meia).valorTotal;
  }
  if (pedido.promocao !== PROMOCAO_ELEVADOR) {
    // Novos pedidos avulsos do site com ciência não podem perder a identificação da tarifa.
    return !(pedido.tipo === "elevador" && pedido.origem === "site" && !pedido.cortesia && pedido.aceiteManutencaoElevadorVersao === VERSAO_MANUTENCAO_ELEVADOR);
  }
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


// Manutenção programada: não há data de reabertura confirmada.
// Para reabrir, atualizar esta política somente após confirmação operacional.
export const INICIO_BLOQUEIO_ELEVADOR = "2026-12-12";
export const DATA_LIMITE_ELEVADOR = "2026-12-11";
export const AVISO_MANUTENCAO_ELEVADOR = "O Elevador Panorâmico tem manutenção prevista a partir de 19/12/2026, sujeita à chegada dos materiais, sem data definida para reabertura. Durante a manutenção, a atração ficará indisponível. As promoções continuam! Garanta seu ingresso com desconto e tenha até 1 ano a partir da compra para utilizá-lo quando o elevador estiver em funcionamento.";
export const VERSAO_MANUTENCAO_ELEVADOR = "2026-11-28-v1";
export const TEXTO_CIENCIA_ELEVADOR = "Estou ciente de que o Elevador Panorâmico poderá estar indisponível na data escolhida. Posso utilizar o acesso ao elevador quando estiver em funcionamento, dentro de 12 meses da compra. A validade do ingresso do Parque não muda e meus direitos de reagendamento e reembolso são preservados.";
export const AVISO_RESERVA_ELEVADOR = "Reservas de parceiros para o elevador a partir de 12/12/2026 permanecem suspensas até orientação do Parque.";
export const AVISO_ACEITE_ELEVADOR = "Confira o aviso de manutenção e confirme a ciência para comprar o ingresso do Elevador.";
export function dadosCienciaElevador(dataVisita: string, agora = new Date()) {
  return { aceiteManutencaoElevador: true, aceiteManutencaoElevadorEm: agora.toISOString(),
    aceiteManutencaoElevadorData: dataVisita, aceiteManutencaoElevadorVersao: VERSAO_MANUTENCAO_ELEVADOR,
    aceiteManutencaoElevadorTexto: TEXTO_CIENCIA_ELEVADOR, validadeElevadorMeses: 12 };
}
export function cienciaElevadorValida(pedido: DadosElevadorManutencao) {
  return pedido.aceiteManutencaoElevador === true &&
    pedido.aceiteManutencaoElevadorVersao === VERSAO_MANUTENCAO_ELEVADOR &&
    pedido.aceiteManutencaoElevadorTexto === TEXTO_CIENCIA_ELEVADOR &&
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
export function validadeNovaElevador(pedido: DadosConsultaElevador) {
  if (pedido.validadeElevadorMeses !== 12 || pedido.aceiteManutencaoElevadorVersao !== VERSAO_MANUTENCAO_ELEVADOR) return "";
  return validadeElevadorCivil(pedido.createdAt);
}
export function ingressoNovoElevadorExpirado(pedido: DadosConsultaElevador, agora = new Date()) {
  const validade = validadeNovaElevador(pedido);
  return Boolean(validade && hojeNoParque(agora) > validade);
}

export function dataElevadorBloqueada(data: unknown) {
  return typeof data === "string" && /^\d{4}-\d{2}-\d{2}$/.test(data) && data >= INICIO_BLOQUEIO_ELEVADOR;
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
  const data = String(pedido.dataVisita || pedido.dataEntrada || "");
  if (!dataCivilConsulta(data) || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return true;
  const risco = dataElevadorBloqueada(data) || dataElevadorBloqueada(hojeNoParque(agora));
  if (pedido.origem === "parceiro" || pedido.reservaAgenciaId || pedido.agenciaId || pedido.cortesia === true) return risco;
  if (pedido.validadeElevadorMeses === 12 || pedido.aceiteManutencaoElevador === true) return !cienciaElevadorValida(pedido);
  return risco;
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
    !visita || !validade || validade < INICIO_BLOQUEIO_ELEVADOR ? "revisar_validade" :
    visita >= INICIO_BLOQUEIO_ELEVADOR ? "agendado" : "validade_aberta";
  return { quantidade, saldo, visita, validade, motivo } as const;
}
