export type PedidoCampingAviso = {
    id: string;
    tipo?: unknown;
    produto?: unknown;
    dataEntrada?: unknown;
    quantidadePessoas?: unknown;
    tipoCamping?: unknown;
    noites?: unknown;
    codigoIngresso?: unknown;
    statusPagamento?: unknown;
    statusOperacional?: unknown;
    utilizadoEm?: unknown;
    validadoEm?: unknown;
    ocultarNoAdmin?: unknown;
    testeEfi?: unknown;
    cortesia?: unknown;
    avisoCampingWhatsapp?: unknown;
};

const texto = (v: unknown) => typeof v === "string" ? v.trim() : "";
const quantidade = (v: unknown) => {
    if (typeof v !== "number" && (typeof v !== "string" || !/^\d+$/.test(v.trim()))) return null;
    const n = Number(v);
    return Number.isSafeInteger(n) && n > 0 ? n : null;
};
const inativos = new Set(["cancelado", "cancelada", "bloqueado", "bloqueada", "reembolsado", "reembolsada", "expirado", "expirada", "valor_divergente"]);

export function dadosReservaCamping(p: PedidoCampingAviso) {
    if (texto(p.tipo).toLowerCase() !== "camping" && texto(p.produto).toLowerCase() !== "camping") return null;
    if (p.statusPagamento !== "pago" || p.ocultarNoAdmin === true || p.testeEfi === true || p.cortesia === true ||
        inativos.has(texto(p.statusOperacional).toLowerCase())) return null;
    const dia = texto(p.dataEntrada);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dia)) return null;
    const dt = new Date(dia + "T00:00:00Z");
    if (!Number.isFinite(dt.getTime()) || dt.toISOString().slice(0, 10) !== dia) return null;
    const tipo = texto(p.tipoCamping).toLowerCase();
    return {
        id: p.id, dia, pessoas: quantidade(p.quantidadePessoas), noites: quantidade(p.noites),
        tipo: tipo === "barraca" ? "Barraca" : tipo === "motorhome" ? "Motorhome" : "Não informado",
        codigo: /^PMN-\d+$/.test(texto(p.codigoIngresso)) ? texto(p.codigoIngresso) : "",
        avisoWhatsapp: Array.isArray(p.avisoCampingWhatsapp) && p.avisoCampingWhatsapp.some(s => s === "falhou" || s === "incerto") ? "Envio WhatsApp não confirmado" : null,
        chegou: Boolean(p.utilizadoEm || p.validadoEm || texto(p.statusOperacional).toLowerCase() === "utilizado"),
    };
}

export function chegadasCamping(pedidos: PedidoCampingAviso[], dia: string) {
    return pedidos.flatMap(p => {
        const reserva = dadosReservaCamping(p);
        return reserva && reserva.dia >= dia ? [reserva] : [];
    }).sort((a, b) => a.dia.localeCompare(b.dia) || Number(a.chegou) - Number(b.chegou) || a.id.localeCompare(b.id));
}
