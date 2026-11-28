import { validadeNovaElevador } from "@/lib/preco-elevador";
import { PROMOCAO_PARQUE_ELEVADOR } from "@/lib/preco-elevador";
import {
    NextRequest,
    NextResponse,
} from "next/server";

import {
    atualizarPedido,
    buscarPedidoPorId,
} from "@/lib/pedidos";

import {
    enviarCorrecaoIngressoElevadorPorEmail,
    enviarIngressoPorEmail,
} from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* =========================================================
   TIPOS
========================================================= */

type TipoReenvio =
    | "todos"
    | "parque"
    | "elevador";

/* =========================================================
   AUXILIARES
========================================================= */

function limpar(
    valor: unknown
) {
    return String(
        valor ||
        ""
    ).trim();
}

function numeroSeguro(
    valor: unknown,
    fallback = 0
) {
    const numero =
        Number(
            valor
        );

    return Number.isFinite(
        numero
    )
        ? numero
        : fallback;
}

function pedidoEhCarrinhoParqueElevador(
    pedido: any
) {
    // Reconhece também combos e pedidos antigos com qtdElevador.
    return Boolean(
        limpar(pedido?.id).startsWith("COMBO120-") ||
        pedido?.promocao === PROMOCAO_PARQUE_ELEVADOR ||
        (numeroSeguro(pedido?.quantidadeParque, numeroSeguro(pedido?.quantidade)) > 0 &&
            numeroSeguro(pedido?.quantidadeElevador ?? pedido?.qtdElevador) > 0 &&
            limpar(pedido?.tipo).toLowerCase() !== "elevador") ||
        (pedido?.codigoIngressoParque && pedido?.codigoIngressoElevador)
    );
}

/* =========================================================
   DESCOBRIR QUANTIDADE CORRETA
========================================================= */

function obterQuantidadePedido(
    pedido: any
) {
    const produto =
        limpar(
            pedido?.produto
        ).toLowerCase();

    /*
     * CAMPING
     */
    if (
        produto.includes(
            "camping"
        )
    ) {
        const quantidadePessoas =
            numeroSeguro(
                pedido?.quantidadePessoas
            );

        if (
            quantidadePessoas >
            0
        ) {
            return quantidadePessoas;
        }
    }

    /*
     * DEMAIS PRODUTOS
     */
    const quantidade =
        numeroSeguro(
            pedido?.quantidade
        );

    if (
        quantidade >
        0
    ) {
        return quantidade;
    }

    /*
     * FALLBACK
     */
    const quantidadePessoas =
        numeroSeguro(
            pedido?.quantidadePessoas
        );

    if (
        quantidadePessoas >
        0
    ) {
        return quantidadePessoas;
    }

    return 1;
}

/* =========================================================
   CÓDIGOS DO CARRINHO
========================================================= */

function obterCodigoParque(
    pedido: any
) {
    return limpar(
        pedido?.codigoIngressoParque ||
        pedido?.codigoIngresso ||
        ""
    );
}

function obterCodigoElevador(
    pedido: any
) {
    return limpar(
        pedido?.codigoIngressoElevador ||
        ""
    );
}

/* =========================================================
   POST
========================================================= */

export async function POST(
    req: NextRequest
) {
    let pedidoId =
        "";

    try {
        const body =
            await req.json();

        pedidoId =
            limpar(
                body?.pedidoId
            );

        const tipoReenvioRaw =
            limpar(
                body?.tipoIngresso
            ).toLowerCase();

        const tipoReenvio:
            TipoReenvio =
            tipoReenvioRaw ===
                "parque" ||
                tipoReenvioRaw ===
                "elevador"
                ? tipoReenvioRaw
                : "todos";

        /* ==========================================
           VALIDAR PEDIDO ID
        ========================================== */

        if (
            !pedidoId
        ) {
            return NextResponse.json(
                {
                    ok:
                        false,

                    error:
                        "pedidoId não informado.",
                },
                {
                    status:
                        400,
                }
            );
        }

        /* ==========================================
           BUSCAR PEDIDO
        ========================================== */

        const pedido: any =
            await buscarPedidoPorId(
                pedidoId,
                { consultarServidor: true }
            );

        if (
            !pedido
        ) {
            return NextResponse.json(
                {
                    ok:
                        false,

                    error:
                        "Pedido não encontrado.",

                    diagnostico: {
                        pedidoIdInformado:
                            pedidoId,
                    },
                },
                {
                    status:
                        404,
                }
            );
        }

        /* ==========================================
           VALIDAR EMAIL
        ========================================== */

        const email =
            limpar(
                pedido.email
            );

        // O endereço informado pela tela é apenas uma conferência, nunca um destinatário alternativo.
        if (typeof body?.emailEsperado === "string" && limpar(body.emailEsperado) !== email) {
            return NextResponse.json({
                ok: false,
                error: "O e-mail cadastrado mudou. Atualize o pedido antes de reenviar.",
            }, { status: 409 });
        }

        if (
            !email
        ) {
            return NextResponse.json(
                {
                    ok:
                        false,

                    error:
                        "Pedido sem e-mail cadastrado.",
                },
                {
                    status:
                        400,
                }
            );
        }

        /* ==========================================
           VALIDAR PAGAMENTO
        ========================================== */

        const statusPagamento =
            limpar(
                pedido.statusPagamento
            ).toLowerCase();

        if (
            statusPagamento !==
            "pago"
        ) {
            return NextResponse.json(
                {
                    ok:
                        false,

                    error:
                        "O ingresso só pode ser reenviado após pagamento confirmado.",

                    diagnostico: {
                        pedidoId:
                            pedido.id,

                        statusPagamento:
                            pedido.statusPagamento ||
                            null,

                        statusOperacional:
                            pedido.statusOperacional ||
                            null,
                    },
                },
                {
                    status:
                        400,
                }
            );
        }

        /* ==========================================
           IDENTIFICAR CARRINHO
        ========================================== */

        const ehCarrinho =
            pedidoEhCarrinhoParqueElevador(
                pedido
            );

        const agora =
            new Date()
                .toISOString();

        const resultados:
            Record<
                string,
                unknown
            > = {};

        /* ==========================================
           CARRINHO PARQUE + ELEVADOR
        ========================================== */

        if (
            ehCarrinho
        ) {
            const quantidadeParque =
                numeroSeguro(
                    pedido.quantidadeParque,
                    numeroSeguro(
                        pedido.quantidade,
                        1
                    )
                );

            const quantidadeElevador =
                numeroSeguro(
                    pedido.quantidadeElevador ?? pedido.qtdElevador,
                    numeroSeguro(
                        pedido.qtdElevador,
                        0
                    )
                );

            const codigoParque =
                obterCodigoParque(
                    pedido
                );

            const codigoElevador =
                obterCodigoElevador(
                    pedido
                );

            if (
                quantidadeParque <=
                0
            ) {
                throw new Error(
                    "Quantidade do Parque inválida no carrinho."
                );
            }

            if (
                quantidadeElevador <=
                0
            ) {
                throw new Error(
                    "Quantidade do Elevador inválida no carrinho."
                );
            }

            if (
                !codigoParque
            ) {
                throw new Error(
                    "Pedido sem codigoIngressoParque."
                );
            }

            if (
                !codigoElevador
            ) {
                throw new Error(
                    "Pedido sem codigoIngressoElevador. O reenvio foi bloqueado para não gerar um código incorreto."
                );
            }

            /* ------------------------------------------
               REENVIO DO PARQUE
            ------------------------------------------ */

            if (
                tipoReenvio ===
                "todos" ||
                tipoReenvio ===
                "parque"
            ) {
                console.log(
                    "REENVIO: ENVIANDO INGRESSO DO PARQUE",
                    {
                        pedidoId:
                            pedido.id,

                        email,

                        codigoParque,

                        quantidadeParque,
                    }
                );

                resultados.parque =
                    await enviarIngressoPorEmail(
                        {
                            para:
                                email,

                            nome:
                                pedido.nome ||
                                "Cliente",

                            produto:
                                "Ingresso Parque",

                            quantidade:
                                quantidadeParque,

                            codigoIngresso:
                                codigoParque,

                            pedidoId:
                                pedido.id,

                            dataVisita:
                                pedido.dataVisita ||
                                pedido.dataEntrada ||
                                "",
                        }
                    );
            }

            /* ------------------------------------------
               REENVIO / CORREÇÃO DO ELEVADOR
            ------------------------------------------ */

            if (
                tipoReenvio ===
                "todos" ||
                tipoReenvio ===
                "elevador"
            ) {
                console.log(
                    "REENVIO: ENVIANDO CORREÇÃO DO ELEVADOR",
                    {
                        pedidoId:
                            pedido.id,

                        email,

                        codigoElevador,

                        quantidadeElevador,
                    }
                );

                resultados.elevador =
                    await enviarCorrecaoIngressoElevadorPorEmail(
                        {
                            para:
                                email,

                            nome:
                                pedido.nome ||
                                "Cliente",

                            quantidade:
                                quantidadeElevador,

                            codigoIngressoElevador:
                                codigoElevador,

                            pedidoId:
                                pedido.id,

                            dataVisita:
                                pedido.dataVisita ||
                                pedido.dataEntrada ||
                                "",
                            validadeElevadorAte: pedido.validadeElevadorMeses === 12 ? validadeNovaElevador(pedido) : undefined,
                        }
                    );

                await atualizarPedido(
                    pedido.id,
                    {
                        emailElevadorCorrecaoEnviado:
                            true,

                        emailElevadorCorrecaoEnviadoEm:
                            agora,

                        emailElevadorCorrecaoCodigo:
                            codigoElevador,

                        emailElevadorCorrecaoErro:
                            "",

                        emailElevadorCorrecaoErroEm:
                            "",
                    }
                );
            }

            /* ------------------------------------------
               REGISTRAR REENVIO DO CARRINHO
            ------------------------------------------ */

            await atualizarPedido(
                pedido.id,
                {
                    emailIngressoReenviado:
                        true,

                    emailIngressoReenviadoEm:
                        agora,

                    emailIngressoReenviadoPara:
                        email,

                    emailCarrinhoSeparado:
                        true,
                }
            );

            return NextResponse.json(
                {
                    ok:
                        true,

                    mensagem:
                        tipoReenvio ===
                            "elevador"
                            ? "Ingresso correto do Elevador reenviado com sucesso."
                            : tipoReenvio ===
                                "parque"
                                ? "Ingresso do Parque reenviado com sucesso."
                                : "Ingressos do Parque e do Elevador reenviados separadamente com sucesso.",

                    pedido: {
                        pedidoId:
                            pedido.id,

                        email,

                        tipo:
                            pedido.tipo,

                        produto:
                            pedido.produto,

                        codigoIngressoParque:
                            codigoParque,

                        codigoIngressoElevador:
                            codigoElevador,

                        quantidadeParque,

                        quantidadeElevador,

                        valorUnitarioElevador:
                            pedido.valorUnitarioElevador ?? null,

                        valorElevador:
                            pedido.valorElevador ?? null,

                        valorTotal:
                            pedido.valorTotal,

                        valorPago:
                            pedido.valorPago,

                        statusPagamento:
                            pedido.statusPagamento,

                        statusOperacional:
                            pedido.statusOperacional,
                    },

                    resultadoEmail:
                        resultados,
                },
                {
                    status:
                        200,
                }
            );
        }

        /* ==========================================
           PEDIDO NORMAL / ANTIGO
        ========================================== */

        const quantidade =
            obterQuantidadePedido(
                pedido
            );

        const codigoIngresso =
            limpar(
                (pedido.tipo === "elevador" ? pedido.codigoIngressoElevador : pedido.codigoIngressoParque) ||
                pedido.codigoIngresso ||
                pedido.qrCodeIngresso
            );

        if (!codigoIngresso) {
            throw new Error("Pedido sem código de ingresso salvo. O reenvio não gera códigos novos.");
        }

        console.log(
            "REENVIO: ENVIANDO INGRESSO NORMAL",
            {
                pedidoId:
                    pedido.id,

                email,

                codigoIngresso,

                produto:
                    pedido.produto,

                quantidade,
            }
        );

        const resultado =
            await enviarIngressoPorEmail(
                {
                    para:
                        email,

                    nome:
                        pedido.nome ||
                        "Cliente",

                    produto:
                        pedido.produto ||
                        "Ingresso Parque Mundo Novo",

                    quantidade,

                    codigoIngresso,

                    pedidoId:
                        pedido.id,

                    dataVisita:
                        pedido.dataVisita ||
                        pedido.dataEntrada ||
                        "",
                    validadeElevadorAte: pedido.tipo === "elevador" && pedido.validadeElevadorMeses === 12 ? validadeNovaElevador(pedido) : undefined,
                }
            );

        await atualizarPedido(
            pedido.id,
            {
                emailIngressoReenviado:
                    true,

                emailIngressoReenviadoEm:
                    agora,

                emailIngressoReenviadoPara:
                    email,
            }
        );

        return NextResponse.json(
            {
                ok:
                    true,

                mensagem:
                    "Ingresso reenviado com sucesso.",

                pedido: {
                    pedidoId:
                        pedido.id,

                    codigoIngresso,

                    nome:
                        pedido.nome ||
                        "",

                    email,

                    produto:
                        pedido.produto ||
                        "",

                    quantidade,

                    statusPagamento:
                        pedido.statusPagamento,

                    statusOperacional:
                        pedido.statusOperacional,
                },

                resultadoEmail:
                    resultado ||
                    null,
            },
            {
                status:
                    200,
            }
        );
    } catch (
    error: any
    ) {
        const mensagemErro =
            error?.message ||
            error?.response?.data?.message ||
            error?.response ||
            String(
                error
            ) ||
            "Erro desconhecido";

        console.error(
            "REENVIO: ERRO AO ENVIAR INGRESSO",
            {
                pedidoId,

                erro:
                    mensagemErro,
            }
        );

        if (
            pedidoId
        ) {
            try {
                const pedidoAtual: any =
                    await buscarPedidoPorId(
                        pedidoId
                    );

                if (
                    pedidoEhCarrinhoParqueElevador(
                        pedidoAtual
                    )
                ) {
                    await atualizarPedido(
                        pedidoId,
                        {
                            emailElevadorCorrecaoErro:
                                mensagemErro,

                            emailElevadorCorrecaoErroEm:
                                new Date()
                                    .toISOString(),
                        }
                    );
                } else {
                    await atualizarPedido(
                        pedidoId,
                        {
                            emailIngressoErro:
                                mensagemErro,

                            emailIngressoErroEm:
                                new Date()
                                    .toISOString(),
                        }
                    );
                }
            } catch (
            erroFirestore
            ) {
                console.error(
                    "REENVIO: ERRO AO REGISTRAR FALHA NO FIRESTORE",
                    erroFirestore
                );
            }
        }

        return NextResponse.json(
            {
                ok:
                    false,

                pedidoId,

                error:
                    mensagemErro,
            },
            {
                status:
                    500,
            }
        );
    }
}