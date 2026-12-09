import { statusQrReserva } from "./status-qr-reserva";

export type ReservaParaChegada = {
    id: string;
    agenciaNome?: unknown;
    codigoGrupo?: unknown;
    dataVisita?: unknown;
    horaPrevista?: unknown;
    totalVisitantes?: unknown;
    adultos?: unknown;
    idosos?: unknown;
    criancas?: unknown;
    statusPagamento?: unknown;
    statusOperacional?: string;
    utilizadoEm?: unknown;
    validadoEm?: unknown;
    ocultarNoAdmin?: unknown;
};

const inativos = new Set([
    "cancelado", "cancelada", "bloqueado", "bloqueada", "reembolsado", "reembolsada",
    "expirado", "expirada", "valor_divergente",
]);

function texto(valor: unknown) {
    return typeof valor === "string" ? valor.trim() : "";
}

function quantidade(valor: unknown) {
    if (typeof valor !== "number" && (typeof valor !== "string" || !/^\d+$/.test(valor.trim()))) return 0;
    const numero = Number(valor);
    return Number.isSafeInteger(numero) && numero > 0 ? numero : 0;
}

export function chegadasAgenciasDoDia(reservas: ReservaParaChegada[], dia: string) {
    return reservas.flatMap((reserva) => {
        if (reserva.dataVisita !== dia || reserva.ocultarNoAdmin === true) return [];

        const pagamento = texto(reserva.statusPagamento).toLowerCase();
        const operacional = texto(reserva.statusOperacional).toLowerCase();
        if (inativos.has(pagamento) || inativos.has(operacional)) return [];

        const chegou = statusQrReserva({ ...reserva, statusOperacional: operacional }).tipo === "validado";
        const pagaNaChegada = pagamento === "a_pagar_na_chegada" && operacional === "reservado";
        if (!chegou && pagamento !== "pago" && !pagaNaChegada) return [];

        // O número do grupo conta adultos, idosos e crianças, não os acessos adicionais do elevador.
        const total = quantidade(reserva.totalVisitantes) || (
            quantidade(reserva.adultos) + quantidade(reserva.idosos) + quantidade(reserva.criancas)
        );
        const horario = texto(reserva.horaPrevista);

        return [{
            id: reserva.id,
            agencia: texto(reserva.agenciaNome) || "Agência não identificada",
            codigo: texto(reserva.codigoGrupo),
            pessoas: total || null,
            horario: /^([01]\d|2[0-3]):[0-5]\d$/.test(horario) ? horario : null,
            chegou,
            pagaNaChegada,
        }];
    }).sort((a, b) => Number(a.chegou) - Number(b.chegou) ||
        (a.horario ?? "24:00").localeCompare(b.horario ?? "24:00") ||
        a.agencia.localeCompare(b.agencia, "pt-BR"));
}
