export const formasReembolso = {
  pix: "Pix",
  cartao: "Cartão",
  dinheiro: "Dinheiro",
  transferencia: "Transferência bancária",
  outra: "Outra",
} as const;

export type FormaReembolso = keyof typeof formasReembolso;

export function formaReembolsoValida(valor: unknown): valor is FormaReembolso {
  return typeof valor === "string" && Object.prototype.hasOwnProperty.call(formasReembolso, valor);
}

export function centavosReembolso(valor: unknown) {
  if (typeof valor !== "number" || !Number.isFinite(valor) || valor <= 0) return null;
  const centavos = Math.round(valor * 100);
  return Number.isSafeInteger(centavos) && centavos > 0 && Math.abs(valor - centavos / 100) < 1e-8 ? centavos : null;
}

export function lerValorReembolso(texto: string) {
  const s = texto.trim();
  if (!/^\d+(?:[,.]\d{1,2})?$/.test(s) && !/^\d{1,3}(?:\.\d{3})+,\d{1,2}$/.test(s)) return null;
  const normalizado = s.includes(",") ? s.replaceAll(".", "").replace(",", ".") : s;
  const centavos = centavosReembolso(Number(normalizado));
  return centavos === null ? null : centavos / 100;
}

export function lerDataReembolso(texto: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return null;
  const data = new Date(texto + "T12:00:00.000Z");
  if (!Number.isFinite(data.getTime()) || data.toISOString().slice(0, 10) !== texto) return null;
  return texto + "T00:00:00-03:00";
}

export function diaAtualReembolso() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
}
