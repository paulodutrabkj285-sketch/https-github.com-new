import "server-only";
import { dadosReservaCamping, type PedidoCampingAviso } from "./chegadas-camping";

type Config = {
    token: string;
    destinatarios: string[];
    phoneId: string;
    apiVersion: string;
};

export function configurarAvisoCamping(env: Record<string, string | undefined>): Config | null {
    if (env.CAMPING_WHATSAPP_ATIVO !== "true") return null;
    const token = env.CAMPING_WHATSAPP_TOKEN?.trim();
    const phoneId = env.CAMPING_WHATSAPP_PHONE_ID?.trim();
    const apiVersion = env.CAMPING_WHATSAPP_API_VERSION?.trim();
    const destinatarios = (env.CAMPING_WHATSAPP_DESTINATARIOS || "").split(",").map(n => n.trim());
    if (!token || !phoneId || !/^\d+$/.test(phoneId) || !apiVersion || !/^v\d+\.\d+$/.test(apiVersion) ||
        destinatarios.length !== 2 || new Set(destinatarios).size !== 2 ||
        destinatarios.some(n => !/^\+55\d{10,11}$/.test(n))) return null;
    return { token, destinatarios, phoneId, apiVersion };
}

// Apenas dados operacionais. Nunca incluem comprador, documento, telefone,
// código de acesso, dados bancários nem valores.
export function payloadAvisoCamping(pedido: PedidoCampingAviso, destinatario: string) {
    const r = dadosReservaCamping(pedido);
    if (!r) return null;
    const valores = [
        r.dia.split("-").reverse().join("/"),
        r.pessoas === null ? "Não informado" : String(r.pessoas),
        r.tipo,
        r.noites === null ? "Não informado" : String(r.noites),
    ];
    return {
        messaging_product: "whatsapp",
        to: destinatario.replace(/^\+/, ""),
        type: "template",
        template: {
            name: "aviso_reserva_camping",
            language: { code: "pt_BR" },
            components: [{ type: "body", parameters: valores.map(text => ({ type: "text", text })) }],
        },
    };
}

export async function enviarAvisosCamping(pedido: PedidoCampingAviso, config: Config, enviar = fetch) {
    if (!dadosReservaCamping(pedido)) return null;
    // Sem intermediário, direto na API oficial. Não repetir envio ambíguo.
    // O administrador deve confirmar consentimento e aprovação do modelo antes de ativar.
    return Promise.all(config.destinatarios.map(async n => {
        try {
            const resposta = await enviar("https://graph.facebook.com/" + config.apiVersion + "/" + config.phoneId + "/messages", {
                method: "POST",
                headers: { Authorization: "Bearer " + config.token, "Content-Type": "application/json" },
                body: JSON.stringify(payloadAvisoCamping(pedido, n)),
                signal: AbortSignal.timeout(5000),
            });
            return resposta.ok ? "aceito" : "falhou";
        } catch {
            return "incerto";
        }
    }));
}
