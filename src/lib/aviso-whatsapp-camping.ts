import "server-only";
import { dadosReservaCamping, type PedidoCampingAviso } from "./chegadas-camping";

type Config = {
    token: string;
    destinatarios: string[];
    payload: Record<string, unknown>;
};

export function configurarAvisoCamping(env: Record<string, string | undefined>): Config | null {
    if (env.CAMPING_WHATSAPP_ATIVO !== "true") return null;
    const token = env.RESPOND_IO_TOKEN?.trim();
    const destinatarios = (env.CAMPING_WHATSAPP_DESTINATARIOS || "").split(",").map(n => n.trim());
    if (!token || destinatarios.length !== 2 || new Set(destinatarios).size !== 2 ||
        destinatarios.some(n => !/^\+55\d{10,11}$/.test(n))) return null;
    try {
        const payload = JSON.parse(env.CAMPING_WHATSAPP_TEMPLATE_PAYLOAD || "");
        const template = payload?.message?.template;
        if (!payload?.channelId || payload.message.type !== "whatsapp_template" ||
            template?.name !== "aviso_reserva_camping" || !Array.isArray(template.components) ||
            template.components.length !== 1 || template.components[0]?.type !== "body") return null;
        return { token, destinatarios, payload };
    } catch {
        return null;
    }
}

// Apenas dados operacionais. Nunca incluem comprador, documento, telefone,
// código de acesso, dados bancários nem valores.
export function payloadAvisoCamping(config: Config, pedido: PedidoCampingAviso) {
    const r = dadosReservaCamping(pedido);
    if (!r) return null;
    const payload = JSON.parse(JSON.stringify(config.payload));
    const body = payload.message.template.components[0];
    const valores = [
        r.dia.split("-").reverse().join("/"),
        r.pessoas === null ? "Não informado" : String(r.pessoas),
        r.tipo,
        r.noites === null ? "Não informado" : String(r.noites),
    ];
    body.parameters = valores.map(text => ({ type: "text", text }));
    if (typeof body.text === "string") body.text = body.text.replace(/\{\{([1-4])\}\}/g, (_: string, n: string) => valores[Number(n) - 1]);
    return payload;
}

export async function enviarAvisosCamping(pedido: PedidoCampingAviso, config: Config, enviar = fetch) {
    const payload = payloadAvisoCamping(config, pedido);
    if (!payload) return null;
    // Não criar contatos nem repetir um envio ambíguo. O administrador deve
    // cadastrar os dois destinatários consentidos e aprovar o modelo antes de ativar.
    return Promise.all(config.destinatarios.map(async n => {
        try {
            const id = encodeURIComponent("phone:" + n);
            const resposta = await enviar("https://api.respond.io/v2/contact/" + id + "/message", {
                method: "POST",
                headers: { Authorization: "Bearer " + config.token, "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(5000),
            });
            return resposta.ok ? "aceito" : "falhou";
        } catch {
            return "incerto";
        }
    }));
}
