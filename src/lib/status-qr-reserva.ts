type ReservaComValidacao = {
    statusOperacional?: string;
    utilizadoEm?: unknown;
    validadoEm?: unknown;
};

const statusAindaNaoValidados = new Set([
    "reservado",
    "reservado_pago",
    "aguardando_pagamento",
    "cancelado",
    "bloqueado",
]);

function lerDataIso(valor: unknown) {
    if (typeof valor !== "string" ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/.test(valor)) return null;
    const data = new Date(valor);
    return Number.isFinite(data.getTime()) ? data : null;
}

const dataHoraPortaria = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
});

export function statusQrReserva(reserva: ReservaComValidacao) {
    const data = lerDataIso(reserva.utilizadoEm) ?? lerDataIso(reserva.validadoEm);
    if (data || reserva.statusOperacional === "utilizado") {
        return {
            tipo: "validado",
            rotulo: "QR validado",
            dataHora: data ? dataHoraPortaria.format(data) : null,
        } as const;
    }

    if (statusAindaNaoValidados.has(reserva.statusOperacional ?? "")) {
        return { tipo: "nao-utilizado", rotulo: "QR não utilizado", dataHora: null } as const;
    }

    return { tipo: "sem-registro", rotulo: "Sem registro de validação", dataHora: null } as const;
}
