import { after, NextResponse } from "next/server";
import { CadastroAgenciaInvalido, criarAgencia, type AgenciaInput } from "@/lib/agencias";
import { enviarAvisoCadastroAgencia } from "@/lib/email";

export const runtime = "nodejs";
export const maxDuration = 60;

const limites = {
    nomeEmpresa: 200,
    responsavel: 200,
    documento: 32,
    telefone: 48,
    whatsapp: 48,
    email: 254,
    cidade: 150,
    estado: 80,
    observacoes: 2000,
} as const;

function lerCadastro(body: unknown): AgenciaInput | null {
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    const dados = body as Record<string, unknown>;
    const { tipoParceiro } = dados;

    if (tipoParceiro !== "agencia" && tipoParceiro !== "guia" &&
        tipoParceiro !== "transportadora" && tipoParceiro !== "operadora") return null;

    const campos = {} as Record<keyof typeof limites, string>;
    for (const campo of Object.keys(limites) as (keyof typeof limites)[]) {
        const valor = dados[campo] ?? (campo === "observacoes" ? "" : undefined);
        if (typeof valor !== "string" || valor.length > limites[campo]) return null;
        const limpo = valor.trim();
        if (!limpo && campo !== "observacoes") return null;
        campos[campo] = limpo;
    }

    const documento = campos.documento.replace(/\D/g, "");
    if (documento.length < 11 || documento.length > 14 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campos.email)) return null;

    // A aprovação e o Cadastur continuam reservados ao painel.
    return { ...campos, tipoParceiro, cadastur: "" };
}

export async function POST(request: Request) {
    const contentType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
    if (contentType !== "application/json") {
        return NextResponse.json({ erro: "Formato de cadastro inválido." }, { status: 415 });
    }

    let dados: AgenciaInput | null = null;
    try {
        const body = await request.text();
        if (body.length <= 16_384) dados = lerCadastro(JSON.parse(body));
    } catch {
        // Não registra dados pessoais nem chama o banco para uma solicitação inválida.
    }

    if (!dados) {
        return NextResponse.json({ erro: "Confira os dados do cadastro e tente novamente." }, { status: 400 });
    }

    let id: string;
    try {
        id = await criarAgencia(dados);
    } catch (erro) {
        if (erro instanceof CadastroAgenciaInvalido) {
            return NextResponse.json({ erro: erro.message }, { status: 409 });
        }
        console.error("Não foi possível salvar um cadastro de parceiro.");
        return NextResponse.json({ erro: "Não foi possível enviar o cadastro. Tente novamente." }, { status: 503 });
    }

    if (dados.tipoParceiro === "agencia") {
        after(async () => {
            try {
                await enviarAvisoCadastroAgencia();
            } catch {
                // O cadastro continua disponível para análise se o SMTP estiver indisponível.
                console.error("Não foi possível avisar por e-mail sobre o cadastro de agência:", id);
            }
        });
    }

    return NextResponse.json({ sucesso: true }, { status: 201 });
}
