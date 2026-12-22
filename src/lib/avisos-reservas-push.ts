import { dadosReservaCamping, type PedidoCampingAviso } from "./chegadas-camping";
import { chegadasAgenciasDoDia, type ReservaParaChegada } from "./chegadas-agencias";
type Entrada = { id: string; [key: string]: unknown };
export type AvisoReserva = { chave: string; em: number; titulo: string; corpo: string; link: "/admin/dashboard" | "/admin/reservas-agencias" };
function dataMs(valor: unknown) {
  if (typeof valor === "string") return Date.parse(valor);
  if (valor && typeof valor === "object" && "toMillis" in valor && typeof valor.toMillis === "function") return Number(valor.toMillis());
  return NaN;
}
const diaBR = (data: string) => data.split("-").reverse().join("/");
const pessoas = (n: number | null) => n === null ? "pessoas não informadas" : n + (n === 1 ? " pessoa" : " pessoas");
export function avisoCamping(pedido: Entrada): AvisoReserva | null {
  const reserva = dadosReservaCamping(pedido as PedidoCampingAviso);
  const em = dataMs(pedido.pagamentoConfirmadoEm);
  if (!reserva || !Number.isFinite(em)) return null;
  return { chave: "camping:" + pedido.id, em, titulo: "🏕️ Nova reserva de camping",
    corpo: "Entrada " + diaBR(reserva.dia) + " · " + pessoas(reserva.pessoas) + " · " + reserva.tipo +
      (reserva.noites === null ? "" : " · " + reserva.noites + (reserva.noites === 1 ? " diária" : " diárias")),
    link: "/admin/dashboard" };
}
export function avisoAgencia(reserva: Entrada): AvisoReserva | null {
  if (reserva.statusPagamento !== "pago" && reserva.statusPagamento !== "a_pagar_na_chegada") return null;
  const dia = typeof reserva.dataVisita === "string" && /^\d{4}-\d{2}-\d{2}$/.test(reserva.dataVisita) ? reserva.dataVisita : "";
  if (!dia) return null;
  const chegada = chegadasAgenciasDoDia([reserva as ReservaParaChegada], dia)[0];
  if (!chegada) return null;
  const em = dataMs(reserva.statusPagamento === "pago" ? reserva.pagamentoConfirmadoEm : reserva.createdAt);
  if (!Number.isFinite(em)) return null;
  return { chave: "agencia:" + reserva.id, em, titulo: "🚌 Nova reserva de agência/guia",
    corpo: "Visita " + diaBR(dia) + " · " + pessoas(chegada.pessoas) + (chegada.pagaNaChegada ? " · Pagamento na chegada" : " · Reserva paga"), link: "/admin/reservas-agencias" };
}
