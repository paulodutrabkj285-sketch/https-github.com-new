import { pedidoComboValidoNoServidor } from "@/lib/combo-parque-elevador-server";
import { comboParqueElevadorAtivo, validadeNovaElevador, cienciaElevadorValida } from "@/lib/preco-elevador";
import { lerNotificacaoPagbank, pagamentoPagbank } from "@/lib/pagbank-notificacao";
import { randomUUID } from "crypto";
import {
    consultarPixEfiConfirmado, efiTxidDoPedido, pedidoAutorizadoParaTesteEfi, VALOR_TESTE_EFI,
} from "@/lib/efi-pix";
import { consultarPixConfirmado } from "@/lib/sicredi-pix";
import {
    atualizarPedido,
    buscarPedidoPorId,
} from "@/lib/pedidos";

import {
    enviarIngressoPorEmail,
    enviarCorrecaoIngressoElevadorPorEmail,
} from "@/lib/email";

import {
    db,
} from "@/lib/firebase";

import {
    doc,
    updateDoc,
    runTransaction,
} from "firebase/firestore";

type CampoTxidPix = "efiTxid" | "sicrediTxid";

type FormaPagamento =
    | "pix"
    | "cartao";

type FinalizarPagamentoParams = {
    pedidoId: string;

    formaPagamento:
    FormaPagamento;

    valorPago?: number;

    pagbankNotificacao?: { raw: string; assinatura: string };

    // Dados opcionais do Pix
    pixEndToEndId?: string;
    pixHorario?: string;
    sicrediTxid?: string;
    efiTxid?: string;
    efiEndToEndId?: string;
    recuperacaoPix?: boolean;

    // Dados opcionais do cartão
    cartaoTransacaoId?: string;
    cartaoAutorizacao?: string;
    cartaoStatus?: string;
    cartaoBandeira?: string;
    cartaoUltimosDigitos?: string;
    cartaoParcelas?: number;
};

type FinalizarPagamentoResultado = {
    ok: boolean;

    pedidoId: string;

    status:
    | "pago"
    | "ja_pago"
    | "reembolsado"
    | "valor_divergente"
    | "pedido_nao_encontrado"
    | "banco_nao_confirmado"
    | "recuperacao_encerrada";

    codigoIngresso?: string;

    emailEnviado?: boolean;

    reservaAgenciaAtualizada?: boolean;

    mensagem: string;
};

/* =========================================================
   VALOR PARA CENTAVOS
========================================================= */

function converterParaCentavos(
    valor: unknown
) {
    const numero =
        Number(
            valor || 0
        );

    if (
        !Number.isFinite(
            numero
        )
    ) {
        return 0;
    }

    return Math.round(
        numero * 100
    );
}

/* =========================================================
   CÓDIGO DO INGRESSO
========================================================= */

export function gerarCodigoIngresso(
    pedidoId: string
) {
    return `PMN-${pedidoId}`;
}


function pedidoEhCarrinhoParqueElevador(
    pedido: any
) {
    return (
        String(
            pedido?.tipo || ""
        ).trim() === "carrinho" &&
        Number(
            pedido?.quantidadeParque || 0
        ) > 0 &&
        Number(
            pedido?.quantidadeElevador || 0
        ) > 0
    );
}

export function obterCodigosCarrinho(
    pedido: any,
    pedidoId: string
) {
    const codigoParque =
        String(
            pedido?.codigoIngressoParque ||
            pedido?.codigoIngresso ||
            gerarCodigoIngresso(pedidoId)
        ).trim();

    const codigoElevador =
        String(
            pedido?.codigoIngressoElevador ||
            `PMN-ELEV-${pedidoId}`
        ).trim();

    return {
        codigoParque,
        codigoElevador,
    };
}

function obterPrecoElevadorCarrinho(
    pedido: any
) {
    const quantidadeElevador =
        Number(
            pedido?.quantidadeElevador ||
            pedido?.qtdElevador ||
            0
        );

    if (
        !Number.isFinite(
            quantidadeElevador
        ) ||
        quantidadeElevador <= 0
    ) {
        return {
            quantidadeElevador: 0,
            valorUnitarioElevador: 75,
            valorElevador: 0,
        };
    }

    const valorUnitarioElevador =
        comboParqueElevadorAtivo(pedido) || quantidadeElevador >= 2
            ? 60
            : 75;

    return {
        quantidadeElevador,
        valorUnitarioElevador,
        valorElevador:
            quantidadeElevador *
            valorUnitarioElevador,
    };
}

/* =========================================================
   URL PÚBLICA DO PDF PARA O WHATSAPP
========================================================= */

function gerarUrlPublicaPdf({
    pedidoId,
    codigoIngresso,
}: {
    pedidoId: string;
    codigoIngresso: string;
}) {
    const baseUrl =
        process.env
            .NEXT_PUBLIC_SITE_URL
            ?.trim() ||
        "https://www.parquemundonovooficial.com.br";

    const url =
        new URL(
            "/api/pdf-ingresso",
            baseUrl
        );

    url.searchParams.set(
        "pedidoId",
        pedidoId
    );

    url.searchParams.set(
        "codigo",
        codigoIngresso
    );

    return url.toString();
}

/* =========================================================
   QUANTIDADE CORRETA DO INGRESSO
========================================================= */

function obterQuantidadeIngresso(
    pedido: any
): number {
    const produto =
        String(
            pedido?.produto ||
            ""
        )
            .trim()
            .toLowerCase();

    /*
     * CAMPING
     *
     * quantidade normalmente representa
     * a quantidade da reserva/item.
     *
     * quantidadePessoas representa
     * o número real de hóspedes.
     */

    if (
        produto.includes(
            "camping"
        )
    ) {
        const quantidadePessoas =
            Number(
                pedido
                    ?.quantidadePessoas ||
                0
            );

        if (
            Number.isFinite(
                quantidadePessoas
            ) &&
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
        Number(
            pedido?.quantidade ||
            0
        );

    if (
        Number.isFinite(
            quantidade
        ) &&
        quantidade > 0
    ) {
        return quantidade;
    }

    /*
     * FALLBACK
     */

    const quantidadePessoas =
        Number(
            pedido
                ?.quantidadePessoas ||
            0
        );

    if (
        Number.isFinite(
            quantidadePessoas
        ) &&
        quantidadePessoas >
        0
    ) {
        return quantidadePessoas;
    }

    return 1;
}

/* =========================================================
   IDENTIFICAR PEDIDO DE AGÊNCIA / PARCEIRO
========================================================= */

function pedidoEhDeParceiro(
    pedido: any
) {
    return (
        String(
            pedido?.origem ||
            ""
        ).trim() ===
        "parceiro" &&
        Boolean(
            String(
                pedido
                    ?.reservaAgenciaId ||
                ""
            ).trim()
        )
    );
}

/* =========================================================
   ATUALIZAR RESERVA DA AGÊNCIA COMO PAGA
========================================================= */

async function confirmarPagamentoReservaAgencia({
    pedido,
    pedidoId,
    formaPagamento,
    valorPago,
    dataConfirmacao,
}: {
    pedido: any;

    pedidoId: string;

    formaPagamento:
    FormaPagamento;

    valorPago?: number;

    dataConfirmacao: string;
}) {
    if (
        !pedidoEhDeParceiro(
            pedido
        )
    ) {
        return false;
    }

    const reservaAgenciaId =
        String(
            pedido
                .reservaAgenciaId ||
            ""
        ).trim();

    if (
        !reservaAgenciaId
    ) {
        return false;
    }

    try {
        const reservaRef =
            doc(
                db,
                "reservas_agencias",
                reservaAgenciaId
            );

        await updateDoc(
            reservaRef,
            {
                modalidadePagamento:
                    "antecipado",

                statusPagamento:
                    "pago",

                formaPagamento,

                pagamentoNaChegada:
                    false,

                statusOperacional:
                    "reservado_pago",

                pedidoId,

                pagamentoConfirmadoEm:
                    dataConfirmacao,

                ...(
                    valorPago !==
                        undefined
                        ? {
                            valorPago:
                                Number(
                                    valorPago
                                ),
                        }
                        : {}
                ),

                updatedAt:
                    new Date(),

                sincronizadoComPedido:
                    true,

                sincronizadoComPedidoEm:
                    dataConfirmacao,
            }
        );

        console.log(
            "FINALIZAÇÃO: RESERVA DA AGÊNCIA ATUALIZADA COMO PAGA",
            {
                pedidoId,

                reservaAgenciaId,

                codigoGrupo:
                    pedido
                        .codigoGrupo ||
                    null,

                formaPagamento,
            }
        );

        return true;
    } catch (
    error: any
    ) {
        const mensagemErro =
            String(
                error?.message ||
                error ||
                "Erro desconhecido."
            );

        console.error(
            "FINALIZAÇÃO: ERRO AO ATUALIZAR RESERVA DA AGÊNCIA",
            {
                pedidoId,

                reservaAgenciaId,

                erro:
                    mensagemErro,
            }
        );

        try {
            await atualizarPedido(
                pedidoId,
                {
                    reservaAgenciaSincronizada:
                        false,

                    reservaAgenciaErro:
                        mensagemErro,

                    reservaAgenciaErroEm:
                        new Date()
                            .toISOString(),
                }
            );
        } catch (
        erroAtualizacaoPedido
        ) {
            console.error(
                "FINALIZAÇÃO: NÃO FOI POSSÍVEL REGISTRAR ERRO DE SINCRONIZAÇÃO",
                erroAtualizacaoPedido
            );
        }

        return false;
    }
}

/* =========================================================
   MARCAR RESERVA COM VALOR DIVERGENTE
========================================================= */

async function marcarValorDivergenteReservaAgencia({
    pedido,
    pedidoId,
    formaPagamento,
    valorPago,
}: {
    pedido: any;

    pedidoId: string;

    formaPagamento:
    FormaPagamento;

    valorPago: number;
}) {
    if (
        !pedidoEhDeParceiro(
            pedido
        )
    ) {
        return;
    }

    const reservaAgenciaId =
        String(
            pedido
                .reservaAgenciaId ||
            ""
        ).trim();

    if (
        !reservaAgenciaId
    ) {
        return;
    }

    try {
        const reservaRef =
            doc(
                db,
                "reservas_agencias",
                reservaAgenciaId
            );

        await runTransaction(db, async (tx) => {
            const pedidoAtual = await tx.get(doc(db, "pedidos", pedidoId));
            if (pedidoAtual.data()?.statusPagamento !== "valor_divergente") return;
            tx.update(reservaRef, {
                statusPagamento:
                    "valor_divergente",

                statusOperacional:
                    "bloqueado",

                formaPagamento,

                valorPago:
                    Number(
                        valorPago
                    ),

                pedidoId,

                pagamentoNaChegada:
                    false,

                valorDivergenteRegistradoEm:
                    new Date()
                        .toISOString(),

                updatedAt:
                    new Date(),
            });
        });
    } catch (
    error
    ) {
        console.error(
            "FINALIZAÇÃO: ERRO AO MARCAR VALOR DIVERGENTE NA RESERVA",
            error
        );
    }
}

/* =========================================================
   FINALIZAR PAGAMENTO
========================================================= */

export function pedidoEncerraRecuperacaoPix(pedido: { statusPagamento?: unknown; statusOperacional?: unknown }) {
    return pedido.statusPagamento === "pago" || pedido.statusPagamento === "reembolsado" ||
        pedido.statusPagamento === "valor_divergente" || pedido.statusOperacional === "bloqueado";
}

export async function finalizarPagamento({
    pedidoId,
    formaPagamento,
    valorPago,

    pixEndToEndId,
    pixHorario,
    sicrediTxid,
    efiTxid,
    efiEndToEndId,
    recuperacaoPix = false,

    cartaoTransacaoId,
    cartaoAutorizacao,
    cartaoStatus,
    cartaoBandeira,
    cartaoUltimosDigitos,
    cartaoParcelas,
    pagbankNotificacao,
}: FinalizarPagamentoParams): Promise<FinalizarPagamentoResultado> {
    if (
        !pedidoId
    ) {
        throw new Error(
            "O ID do pedido não foi informado."
        );
    }

    const pedido: any =
        await buscarPedidoPorId(
            pedidoId
        );

    if (
        !pedido
    ) {
        console.error(
            "FINALIZAÇÃO: PEDIDO NÃO ENCONTRADO",
            {
                pedidoId,
                formaPagamento,
            }
        );

        return {
            ok:
                false,

            pedidoId,

            status:
                "pedido_nao_encontrado",

            mensagem:
                "Pedido não encontrado.",
        };
    }

    const recuperacaoEncerrada: FinalizarPagamentoResultado = {
        ok: false, pedidoId, status: "recuperacao_encerrada", mensagem: "Recuperação Pix encerrada.",
    };
    const txidRecuperado = efiTxid || sicrediTxid;
    const campoRecuperado = efiTxid ? "efiTxid" : "sicrediTxid";
    if (recuperacaoPix && (!txidRecuperado || pedido[campoRecuperado] !== txidRecuperado ||
        pedidoEncerraRecuperacaoPix(pedido))) return recuperacaoEncerrada;

    const resultadoReembolsado: FinalizarPagamentoResultado = {
        ok: false, pedidoId, status: "reembolsado", mensagem: "Pedido reembolsado.",
    };
    if (pedido.statusPagamento === "reembolsado") return resultadoReembolsado;

    if (!pedidoComboValidoNoServidor(pedidoId, pedido)) {
        return { ok: false, pedidoId, status: "valor_divergente", mensagem: "Combo sem autorização válida ou com valores divergentes." };
    }

    let pagbankTransacaoId = "";
    if (pagbankNotificacao) {
        const pagamento = pagamentoPagbank(lerNotificacaoPagbank(pagbankNotificacao.raw, pagbankNotificacao.assinatura), pedidoId);
        if (!pagamento) return { ok: false, pedidoId, status: "banco_nao_confirmado", mensagem: "PagBank sem confirmação válida." };
        formaPagamento = pagamento.forma;
        valorPago = pagamento.valor;
        pagbankTransacaoId = pagamento.transacaoId;
    }

    const ehCarrinho =
        pedidoEhCarrinhoParqueElevador(
            pedido
        );

    const codigoIngresso =
        pedido.codigoIngresso ||
        gerarCodigoIngresso(
            pedido.id ||
            pedidoId
        );

    const {
        codigoParque,
        codigoElevador,
    } = obterCodigosCarrinho(
        pedido,
        pedido.id || pedidoId
    );

    const {
        quantidadeElevador:
        quantidadeElevadorCarrinho,
        valorUnitarioElevador:
        valorUnitarioElevadorCarrinho,
        valorElevador:
        valorElevadorCarrinho,
    } = obterPrecoElevadorCarrinho(
        pedido
    );

    /* =====================================================
       PEDIDO JÁ PAGO
    ===================================================== */

    if (
        pedido.statusPagamento ===
        "pago"
    ) {
        const reservaAgenciaAtualizada =
            await confirmarPagamentoReservaAgencia(
                {
                    pedido,

                    pedidoId,

                    formaPagamento:
                        pedido.formaPagamento ===
                            "cartao"
                            ? "cartao"
                            : pedido.formaPagamento ===
                                "pix"
                                ? "pix"
                                : formaPagamento,

                    valorPago:
                        pedido.valorPago !==
                            undefined
                            ? Number(
                                pedido.valorPago
                            )
                            : valorPago,

                    dataConfirmacao:
                        pedido.pagamentoConfirmadoEm ||
                        new Date()
                            .toISOString(),
                }
            );

        let emailEnviado =
            Boolean(
                pedido
                    .emailIngressoEnviado
            );

        if (
            !emailEnviado &&
            pedido.email
        ) {
            emailEnviado =
                await tentarEnviarEmail(
                    {
                        pedido,

                        pedidoId,

                        codigoIngresso:
                            ehCarrinho
                                ? codigoParque
                                : codigoIngresso,
                    }
                );
        }

        console.log(
            "FINALIZAÇÃO: PEDIDO JÁ ESTAVA PAGO",
            {
                pedidoId,

                formaPagamento,

                codigoIngresso,

                emailEnviado,

                reservaAgenciaAtualizada,
            }
        );

        return {
            ok:
                true,

            pedidoId,

            status:
                "ja_pago",

            codigoIngresso,

            emailEnviado,

            reservaAgenciaAtualizada,

            mensagem:
                "O pedido já estava confirmado.",
        };
    }

    function valorEsperado(dados: typeof pedido, campo: CampoTxidPix) {
        if (formaPagamento === "pix" && !pagbankNotificacao && campo === "efiTxid" &&
            dados.testeEfi === true && dados.valorTesteEfi === VALOR_TESTE_EFI &&
            dados.valorOriginalTesteEfi === dados.valorTotal &&
            dados.efiTxid === efiTxidDoPedido(pedidoId) && pedidoAutorizadoParaTesteEfi(pedidoId, dados)) {
            return VALOR_TESTE_EFI;
        }
        return dados.valorTotal;
    }

    // Webhook e checkout só liberam o pedido com prova da API bancária.
    let campoTxid: CampoTxidPix = "sicrediTxid";
    let txidConfirmado = "";
    if (formaPagamento === "pix" && !pagbankNotificacao) {
        const campos: CampoTxidPix[] = efiTxid ? ["efiTxid"] : sicrediTxid ? ["sicrediTxid"] :
            pedido.pixProvider === "efi" ? ["efiTxid", "sicrediTxid"] : ["sicrediTxid", "efiTxid"];
        const consultas = campos.filter(campo => typeof pedido[campo] === "string" && pedido[campo].trim());
        const provas = await Promise.allSettled(consultas.map(async campo => {
            const txid = pedido[campo].trim();
            const txidNotificado = campo === "efiTxid" ? efiTxid : sicrediTxid;
            if (txidNotificado && txidNotificado !== txid) return null;
            const confirmado = await (campo === "efiTxid" ? consultarPixEfiConfirmado(txid) : consultarPixConfirmado(txid));
            if (!confirmado || (efiEndToEndId && confirmado.endToEndId !== efiEndToEndId)) return null;
            return { campo, txid, confirmado };
        }));
        const recebimentos = provas.flatMap(prova => prova.status === "fulfilled" && prova.value ? [prova.value] : []);
        const recebimento = recebimentos.find(({ campo, confirmado }) =>
            converterParaCentavos(confirmado.valor) === converterParaCentavos(valorEsperado(pedido, campo))) ?? recebimentos[0];
        if (!recebimento) {
            const erro = provas.find(prova => prova.status === "rejected");
            if (erro?.status === "rejected") throw erro.reason;
            return { ok: false, pedidoId, status: "banco_nao_confirmado", mensagem: "Pix ainda não confirmado pelo banco." };
        }
        const { campo, txid, confirmado } = recebimento;
        campoTxid = campo;
        txidConfirmado = txid;
        valorPago = confirmado.valor;
        pixEndToEndId = confirmado.endToEndId;
        pixHorario = confirmado.horario;
        if (campo === "sicrediTxid") sicrediTxid = txid;
    }

    if (!Number.isFinite(valorPago) || Number(valorPago) <= 0 ||
        (formaPagamento === "cartao" && !pagbankNotificacao &&
            (!cartaoTransacaoId || !["aprovado", "aprovado_simulacao"].includes(cartaoStatus || "")))) {
        return { ok: false, pedidoId, status: "banco_nao_confirmado", mensagem: "Confirmação bancária incompleta." };
    }


    /* =====================================================
       CONFERÊNCIA DO VALOR
    ===================================================== */

    if (
        valorPago !==
        undefined
    ) {
        const valorPedidoCentavos = converterParaCentavos(valorEsperado(pedido, campoTxid));

        const valorPagoCentavos =
            converterParaCentavos(
                valorPago
            );

        if (
            valorPagoCentavos !==
            valorPedidoCentavos
        ) {
            if (pagbankNotificacao || campoTxid === "efiTxid") return {
                ok: false, pedidoId, status: "valor_divergente", mensagem: "O valor pago é diferente do valor do pedido.",
            };
            const divergenciaGravada = await gravarSeNaoPago(
                pedidoId,
                {
                    statusPagamento:
                        "valor_divergente",

                    statusOperacional:
                        "bloqueado",

                    formaPagamento,

                    valorPago:
                        Number(
                            valorPago
                        ),

                    sicrediStatus:
                        formaPagamento ===
                            "pix"
                            ? "CONCLUIDA"
                            : cartaoStatus ||
                            "VALOR_DIVERGENTE",

                    ...(
                        formaPagamento ===
                            "pix"
                            ? {
                                pixEndToEndId:
                                    pixEndToEndId ||
                                    "",

                                pixHorario:
                                    pixHorario ||
                                    "",

                                sicrediTxid:
                                    sicrediTxid ||
                                    pedido.sicrediTxid ||
                                    "",
                            }
                            : {
                                cartaoTransacaoId:
                                    cartaoTransacaoId ||
                                    "",

                                cartaoAutorizacao:
                                    cartaoAutorizacao ||
                                    "",

                                cartaoStatus:
                                    cartaoStatus ||
                                    "VALOR_DIVERGENTE",

                                cartaoBandeira:
                                    cartaoBandeira ||
                                    "",

                                cartaoUltimosDigitos:
                                    cartaoUltimosDigitos ||
                                    "",

                                cartaoParcelas:
                                    Number(
                                        cartaoParcelas ||
                                        1
                                    ),
                            }
                    ),

                    valorDivergenteRegistradoEm:
                        new Date()
                            .toISOString(),
                },
                recuperacaoPix ? txidRecuperado : undefined
            );

            if (!divergenciaGravada) {
                if (recuperacaoPix) return recuperacaoEncerrada;
                const atual = await buscarPedidoPorId(pedidoId);
                if (atual?.statusPagamento === "reembolsado") return resultadoReembolsado;
                if (atual?.statusPagamento === "pago") return {
                    ok: true, pedidoId, status: "ja_pago", codigoIngresso: atual.codigoIngresso,
                    emailEnviado: Boolean(atual.emailIngressoEnviado), mensagem: "Pedido já confirmado.",
                };
                throw new Error("Pedido alterado durante a conferência do valor.");
            }

            await marcarValorDivergenteReservaAgencia(
                {
                    pedido,

                    pedidoId,

                    formaPagamento,

                    valorPago:
                        Number(
                            valorPago
                        ),
                }
            );

            console.error(
                "FINALIZAÇÃO: VALOR DIVERGENTE",
                {
                    pedidoId,

                    formaPagamento,

                    valorPedido:
                        pedido.valorTotal,

                    valorPago,
                }
            );

            return {
                ok:
                    false,

                pedidoId,

                status:
                    "valor_divergente",

                mensagem:
                    "O valor pago é diferente do valor do pedido.",
            };
        }
    }

    /* =====================================================
       PAGAMENTO CONFIRMADO
    ===================================================== */

    const dataConfirmacao =
        new Date()
            .toISOString();

    const dadosPagamento:
        Record<
            string,
            unknown
        > = {
        statusPagamento:
            "pago",

        statusOperacional:
            "ativo",

        formaPagamento,

        codigoIngresso:
            ehCarrinho
                ? codigoParque
                : codigoIngresso,

        qrCodeIngresso:
            ehCarrinho
                ? codigoParque
                : codigoIngresso,

        ...(ehCarrinho
            ? {
                codigoIngressoParque:
                    codigoParque,

                qrCodeIngressoParque:
                    codigoParque,

                codigoIngressoElevador:
                    codigoElevador,

                qrCodeIngressoElevador:
                    codigoElevador,

                quantidadeElevador:
                    quantidadeElevadorCarrinho,

                qtdElevador:
                    quantidadeElevadorCarrinho,

                valorUnitarioElevador:
                    valorUnitarioElevadorCarrinho,

                valorElevador:
                    valorElevadorCarrinho,

                elevador:
                    true,

                elevadorValidado:
                    false,

                elevadorQuantidadeValidada:
                    Number(
                        pedido.elevadorQuantidadeValidada ||
                        0
                    ),
            }
            : {}),

        pagamentoConfirmadoEm:
            dataConfirmacao,

        atualizadoEm:
            dataConfirmacao,
    };

    if (
        valorPago !==
        undefined
    ) {
        dadosPagamento
            .valorPago =
            Number(
                valorPago
            );
    }

    /* =====================================================
       PIX
    ===================================================== */

    if (
        formaPagamento ===
        "pix"
    ) {
        dadosPagamento
            .sicrediStatus =
            "CONCLUIDA";

        dadosPagamento
            .pixEndToEndId =
            pixEndToEndId ||
            "";

        dadosPagamento
            .pixHorario =
            pixHorario ||
            "";

        dadosPagamento
            .sicrediTxid =
            sicrediTxid ||
            pedido.sicrediTxid ||
            "";

        dadosPagamento
            .pixConfirmadoEm =
            dataConfirmacao;
    }

    /* =====================================================
       CARTÃO
    ===================================================== */

    if (
        formaPagamento ===
        "cartao"
    ) {
        dadosPagamento
            .sicrediStatus =
            cartaoStatus ||
            "APROVADO";

        dadosPagamento
            .cartaoStatus =
            cartaoStatus ||
            "APROVADO";

        dadosPagamento
            .cartaoTransacaoId =
            cartaoTransacaoId ||
            "";

        dadosPagamento
            .cartaoAutorizacao =
            cartaoAutorizacao ||
            "";

        dadosPagamento
            .cartaoBandeira =
            cartaoBandeira ||
            "";

        dadosPagamento
            .cartaoUltimosDigitos =
            cartaoUltimosDigitos ||
            "";

        dadosPagamento
            .cartaoParcelas =
            Number(
                cartaoParcelas ||
                1
            );

        dadosPagamento
            .cartaoConfirmadoEm =
            dataConfirmacao;
    }

    if (campoTxid === "efiTxid") {
        delete dadosPagamento.sicrediStatus;
        delete dadosPagamento.sicrediTxid;
        dadosPagamento.efiStatus = "CONCLUIDA";
        dadosPagamento.pixProvider = "efi";
    }

    if (pagbankNotificacao) {
        // PagBank tem identificadores próprios; não sobrescrever dados Sicredi.
        for (const campo of ["sicrediStatus", "sicrediTxid", "pixEndToEndId", "pixHorario"]) delete dadosPagamento[campo];
        dadosPagamento.pagbankStatus = "PAID";
        dadosPagamento.pagbankTransacaoId = pagbankTransacaoId;
    }

    /* =====================================================
       ATUALIZA PEDIDO
    ===================================================== */

    const gravado = await runTransaction(db, async (tx) => {
        const ref = doc(db, "pedidos", pedidoId);
        const snap = await tx.get(ref);
        if (!snap.exists()) throw new Error("Pedido não encontrado.");
        const atual = snap.data();
        if (recuperacaoPix && (pedidoEncerraRecuperacaoPix(atual) ||
            atual[campoRecuperado] !== txidRecuperado)) return "recuperacao_encerrada";
        if (atual.statusPagamento === "reembolsado") return "reembolsado";
        if (atual.statusPagamento === "pago") return false;
        if ((valorPago !== undefined && converterParaCentavos(valorEsperado(atual, campoTxid)) !== converterParaCentavos(valorPago)) ||
            (formaPagamento === "pix" && !pagbankNotificacao && atual[campoTxid] !== txidConfirmado)) {
            throw new Error("Pedido alterado durante a confirmação bancária.");
        }
        // Nunca reativar ingresso cancelado, bloqueado ou já utilizado.
        if (["cancelado", "bloqueado", "utilizado"].includes(atual.statusOperacional)) {
            dadosPagamento.statusOperacional = atual.statusOperacional;
        }
        dadosPagamento.codigoIngresso = atual.codigoIngresso || dadosPagamento.codigoIngresso;
        dadosPagamento.qrCodeIngresso = atual.qrCodeIngresso || dadosPagamento.qrCodeIngresso;
        for (const campo of ["codigoIngressoParque", "qrCodeIngressoParque", "codigoIngressoElevador", "qrCodeIngressoElevador", "elevadorValidado", "elevadorQuantidadeValidada"]) {
            if (atual[campo] !== undefined && atual[campo] !== "") dadosPagamento[campo] = atual[campo];
        }
        const ocultarNoAdmin = campoTxid === "efiTxid" &&
            atual.origem !== "parceiro" && !atual.reservaAgenciaId && !atual.agenciaId && atual.cortesia !== true;
        tx.update(ref, {
            ...dadosPagamento,
            ...(cienciaElevadorValida(atual) ? { cienciaElevadorConferidaEm: dataConfirmacao } : {}),
            ...(ocultarNoAdmin ? { ocultarNoAdmin: true } : {}),
            updatedAt: dataConfirmacao,
        });
        return true;
    });
    if (gravado === "recuperacao_encerrada") return recuperacaoEncerrada;
    if (gravado === "reembolsado") return resultadoReembolsado;
    if (!gravado) {
        return {
            ok: true, pedidoId, status: "ja_pago", codigoIngresso,
            emailEnviado: Boolean((await buscarPedidoPorId(pedidoId))?.emailIngressoEnviado),
            mensagem: "Pedido já confirmado por outra execução."
        };
    }

    console.log("FINALIZAÇÃO: PAGAMENTO GRAVADO", {
        pedidoId,
        provider: pagbankNotificacao ? "pagbank" : campoTxid === "efiTxid" ? "efi" : "sicredi",
        statusFinal: "pago",
    });

    if (txidConfirmado) {
        const provider = campoTxid === "efiTxid" ? "efi" : "sicredi";
        const chaveEsperada = (provider === "efi" ? process.env.EFI_PIX_KEY : process.env.SICREDI_PIX_KEY)?.trim();
        console.log("PIX: CONFIRMAÇÃO GRAVADA", {
            pedidoId,
            provider,
            txidFinal: txidConfirmado.length > 6 ? txidConfirmado.slice(-6) : undefined,
            statusBanco: "CONCLUIDA",
            valorConfirmado: valorPago,
            endToEndIdFinal: pixEndToEndId && pixEndToEndId.length > 6 ? pixEndToEndId.slice(-6) : undefined,
            horarioConfirmacao: pixHorario,
            chaveEsperadaFinal: chaveEsperada && chaveEsperada.length > 4 ? chaveEsperada.slice(-4) : undefined,
        });
    }

    /* =====================================================
       SINCRONIZA RESERVA DA AGÊNCIA
    ===================================================== */

    const reservaAgenciaAtualizada =
        await confirmarPagamentoReservaAgencia(
            {
                pedido,

                pedidoId,

                formaPagamento,

                valorPago,

                dataConfirmacao,
            }
        );

    if (
        pedidoEhDeParceiro(
            pedido
        )
    ) {
        try {
            await atualizarPedido(
                pedidoId,
                {
                    reservaAgenciaSincronizada:
                        reservaAgenciaAtualizada,

                    reservaAgenciaSincronizadaEm:
                        reservaAgenciaAtualizada
                            ? dataConfirmacao
                            : "",
                }
            );
        } catch (
        error
        ) {
            console.error(
                "FINALIZAÇÃO: ERRO AO REGISTRAR SINCRONIZAÇÃO DA RESERVA NO PEDIDO",
                error
            );
        }
    }

    /* =====================================================
       E-MAIL + WHATSAPP
    ===================================================== */

    const emailEnviado =
        await tentarEnviarEmail(
            {
                pedido,

                pedidoId,

                codigoIngresso:
                    ehCarrinho
                        ? codigoParque
                        : codigoIngresso,
            }
        );

    // Somente a execução que gravou um novo pagamento chega aqui.
    // O envio opcional não interfere no ingresso nem na confirmação financeira.
    if (process.env.CAMPING_WHATSAPP_ATIVO === "true" &&
        (pedido.tipo === "camping" || pedido.produto === "Camping")) {
        try {
            const { configurarAvisoCamping, enviarAvisosCamping } = await import("@/lib/aviso-whatsapp-camping");
            const config = configurarAvisoCamping(process.env);
            const atual = config ? await buscarPedidoPorId(pedidoId) : null;
            const resultados = atual && config ? await enviarAvisosCamping({ ...atual, id: pedidoId }, config) : null;
            if (resultados) {
                await atualizarPedido(pedidoId, {
                    avisoCampingWhatsapp: resultados,
                    avisoCampingWhatsappEm: new Date().toISOString(),
                });
            } else if (!config) {
                console.warn("AVISO CAMPING: configuração incompleta.");
            }
        } catch {
            console.warn("AVISO CAMPING: envio não confirmado.");
        }
    }

    /* =====================================================
       RESULTADO
    ===================================================== */

    return {
        ok:
            true,

        pedidoId,

        status:
            "pago",

        codigoIngresso,

        emailEnviado,

        reservaAgenciaAtualizada,

        mensagem:
            pedidoEhDeParceiro(
                pedido
            )
                ? "Pagamento confirmado e reserva da agência liberada."
                : ehCarrinho
                    ? "Pagamento confirmado e ingressos do Parque e do Elevador liberados separadamente."
                    : "Pagamento confirmado e ingresso liberado.",
    };
}

/* =========================================================
   ENVIO DO E-MAIL + WHATSAPP
========================================================= */

async function tentarEnviarEmailSemLease({
    pedido,
    pedidoId,
    codigoIngresso,
    salvarPedido = atualizarPedido,
}: {
    salvarPedido?: typeof atualizarPedido;
    pedido: any;

    pedidoId: string;

    codigoIngresso: string;
}) {
    if (
        pedido
            .emailIngressoEnviado
    ) {
        return true;
    }

    if (
        !pedido.email
    ) {
        console.log(
            "FINALIZAÇÃO: PEDIDO SEM E-MAIL",
            {
                pedidoId,
            }
        );

        await salvarPedido(
            pedidoId,
            {
                emailIngressoErro:
                    "Pedido sem endereço de e-mail.",

                emailIngressoErroEm:
                    new Date()
                        .toISOString(),
            }
        );

        return false;
    }

    try {
        const telefone =
            String(
                pedido.telefone ||
                pedido.celular ||
                pedido.whatsapp ||
                ""
            ).trim();

        const ehCarrinho =
            pedidoEhCarrinhoParqueElevador(
                pedido
            );

        const {
            codigoParque,
            codigoElevador,
        } = obterCodigosCarrinho(
            pedido,
            pedido.id || pedidoId
        );

        const dataVisita =
            pedido.dataVisita ||
            pedido.dataEntrada ||
            "";

        let whatsappResultado: any =
            null;

        if (ehCarrinho) {
            const quantidadeParque =
                Number(
                    pedido.quantidadeParque ||
                    pedido.quantidade ||
                    1
                );

            const quantidadeElevador =
                Number(
                    pedido.quantidadeElevador ||
                    pedido.qtdElevador ||
                    1
                );

            const whatsappPdfUrlParque =
                gerarUrlPublicaPdf(
                    {
                        pedidoId,

                        codigoIngresso:
                            codigoParque,
                    }
                );

            console.log(
                "FINALIZAÇÃO: ENVIANDO INGRESSO DO PARQUE",
                {
                    pedidoId,
                    codigoParque,
                    quantidadeParque,
                }
            );

            const resultadoParque =
                await enviarIngressoPorEmail(
                    {
                        para:
                            pedido.email,

                        nome:
                            pedido.nome ||
                            "Cliente",

                        produto:
                            "Ingresso Parque",

                        quantidade:
                            quantidadeParque,

                        codigoIngresso:
                            codigoParque,

                        pedidoId,

                        dataVisita,

                        telefone,

                        whatsappPdfUrl:
                            whatsappPdfUrlParque,
                    }
                );

            whatsappResultado =
                (resultadoParque as any)
                    ?.whatsapp ||
                null;

            console.log(
                "FINALIZAÇÃO: ENVIANDO INGRESSO DO ELEVADOR",
                {
                    pedidoId,
                    codigoElevador,
                    quantidadeElevador,
                }
            );

            /*
             * O Elevador é enviado em um segundo e-mail/PDF.
             *
             * Não enviamos WhatsApp nessa segunda chamada
             * para evitar que o template atual do Parque
             * seja reutilizado indevidamente no Elevador.
             */
            await enviarIngressoPorEmail(
                {
                    para:
                        pedido.email,

                    nome:
                        pedido.nome ||
                        "Cliente",

                    produto:
                        "Elevador Panorâmico",

                    quantidade:
                        quantidadeElevador,

                    codigoIngresso:
                        codigoElevador,

                    pedidoId,

                    dataVisita,
                    validadeElevadorAte: validadeNovaElevador(pedido) || undefined,
                }
            );

            await salvarPedido(
                pedidoId,
                {
                    emailParqueEnviado:
                        true,

                    emailElevadorEnviado:
                        true,

                    emailCarrinhoSeparado:
                        true,
                }
            );
        } else {
            const whatsappPdfUrl =
                gerarUrlPublicaPdf(
                    {
                        pedidoId,

                        codigoIngresso,
                    }
                );

            const quantidade =
                obterQuantidadeIngresso(
                    pedido
                );

            console.log(
                "FINALIZAÇÃO: PREPARANDO ENVIO",
                {
                    pedidoId,

                    email:
                        pedido.email,

                    telefone:
                        telefone ||
                        null,

                    produto:
                        pedido.produto ||
                        null,

                    quantidadeFirestore:
                        pedido.quantidade ??
                        null,

                    quantidadePessoasFirestore:
                        pedido.quantidadePessoas ??
                        null,

                    quantidadeUtilizada:
                        quantidade,

                    whatsappPdfUrl,
                }
            );

            const resultadoEnvio =
                await enviarIngressoPorEmail(
                    {
                        para:
                            pedido.email,

                        nome:
                            pedido.nome ||
                            "Cliente",

                        produto:
                            pedido.produto ||
                            "Ingresso Parque Mundo Novo",

                        quantidade,

                        codigoIngresso,

                        pedidoId,

                        dataVisita,
                        validadeElevadorAte: pedido.tipo === "elevador" ? validadeNovaElevador(pedido) || undefined : undefined,

                        telefone,

                        whatsappPdfUrl,
                    }
                );

            whatsappResultado =
                (resultadoEnvio as any)
                    ?.whatsapp ||
                null;
        }

        const whatsappEnviado =
            Boolean(
                whatsappResultado
                    ?.enviado
            );

        const agora =
            new Date()
                .toISOString();

        await salvarPedido(
            pedidoId,
            {
                emailIngressoEnviado:
                    true,

                emailIngressoEnviadoEm:
                    agora,

                emailIngressoErro:
                    "",

                emailIngressoErroEm:
                    "",

                whatsappIngressoEnviado:
                    whatsappEnviado,

                whatsappIngressoEnviadoEm:
                    whatsappEnviado
                        ? agora
                        : "",

                whatsappIngressoErro:
                    whatsappEnviado
                        ? ""
                        : String(
                            whatsappResultado
                                ?.erro ||
                            whatsappResultado
                                ?.motivo ||
                            (
                                telefone
                                    ? "WhatsApp não enviado."
                                    : "Pedido sem telefone para WhatsApp."
                            )
                        ),

                whatsappIngressoErroEm:
                    whatsappEnviado
                        ? ""
                        : agora,
            }
        );

        console.log(
            "FINALIZAÇÃO: INGRESSO(S) PROCESSADO(S)",
            {
                pedidoId,

                email:
                    pedido.email,

                carrinho:
                    ehCarrinho,

                codigoParque:
                    ehCarrinho
                        ? codigoParque
                        : null,

                codigoElevador:
                    ehCarrinho
                        ? codigoElevador
                        : null,

                emailEnviado:
                    true,

                whatsappEnviado,
            }
        );

        return true;
    } catch (
    error: any
    ) {
        const mensagemErro =
            String(
                error?.message ||
                error ||
                "Erro desconhecido ao enviar e-mail."
            );

        console.error(
            "FINALIZAÇÃO: ERRO AO ENVIAR INGRESSO",
            {
                pedidoId,

                erro:
                    mensagemErro,
            }
        );

        await salvarPedido(
            pedidoId,
            {
                emailIngressoEnviado:
                    false,

                emailIngressoErro:
                    mensagemErro,

                emailIngressoErroEm:
                    new Date()
                        .toISOString(),
            }
        );

        /*
         * O pagamento continua válido
         * mesmo se o envio do ingresso falhar.
         */
        return false;
    }
}

/* =========================================================
   REENVIO CORRETIVO DO INGRESSO DO ELEVADOR
   - somente pedidos pagos
   - somente carrinho Parque + Elevador
   - reutiliza o codigoIngressoElevador existente
   - não altera Pix, statusPagamento ou valorTotal
========================================================= */

export async function reenviarCorrecaoIngressoElevador(
    pedidoId: string
) {
    const id =
        String(
            pedidoId || ""
        ).trim();

    if (!id) {
        throw new Error(
            "O ID do pedido não foi informado."
        );
    }

    const pedido: any =
        await buscarPedidoPorId(
            id
        );

    if (!pedido) {
        throw new Error(
            "Pedido não encontrado."
        );
    }

    if (
        pedido.statusPagamento !==
        "pago"
    ) {
        throw new Error(
            "O ingresso do Elevador só pode ser reenviado para pedido pago."
        );
    }

    if (
        !pedidoEhCarrinhoParqueElevador(
            pedido
        )
    ) {
        throw new Error(
            "Este pedido não é um carrinho Parque + Elevador."
        );
    }

    const quantidadeElevador =
        Number(
            pedido.quantidadeElevador ||
            pedido.qtdElevador ||
            0
        );

    if (
        !Number.isFinite(
            quantidadeElevador
        ) ||
        quantidadeElevador <= 0
    ) {
        throw new Error(
            "O pedido não possui quantidade válida de ingressos do Elevador."
        );
    }

    const codigoElevador =
        String(
            pedido.codigoIngressoElevador ||
            ""
        ).trim();

    if (!codigoElevador) {
        throw new Error(
            "O pedido não possui codigoIngressoElevador. O reenvio foi bloqueado para não gerar um código novo."
        );
    }

    const email =
        String(
            pedido.email ||
            ""
        ).trim();

    if (!email) {
        throw new Error(
            "O pedido não possui e-mail para reenvio."
        );
    }

    /*
     * Regra oficial:
     * 1 ingresso = R$ 75
     * 2 ou mais = R$ 60 por pessoa
     */
    const valorUnitarioElevador =
        comboParqueElevadorAtivo(pedido) || quantidadeElevador >= 2
            ? 60
            : 75;

    const valorElevadorCorreto =
        quantidadeElevador *
        valorUnitarioElevador;

    /*
     * Para pedidos já pagos:
     * - NÃO alteramos valorTotal
     * - NÃO alteramos valorPago
     * - NÃO alteramos Pix/TXID
     * - NÃO alteramos códigos
     *
     * Só corrigimos os campos descritivos do Elevador
     * quando o subtotal já armazenado confirma a regra.
     */
    const valorElevadorAtual =
        Number(
            pedido.valorElevador ||
            0
        );

    const podeCorrigirPreco =
        converterParaCentavos(
            valorElevadorAtual
        ) ===
        converterParaCentavos(
            valorElevadorCorreto
        );

    const agora =
        new Date()
            .toISOString();

    try {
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
                    id,

                dataVisita:
                    pedido.dataVisita ||
                    pedido.dataEntrada ||
                    "",
                validadeElevadorAte: validadeNovaElevador(pedido) || undefined,
            }
        );

        const dadosAtualizacao:
            Record<
                string,
                unknown
            > = {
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
        };

        if (
            podeCorrigirPreco
        ) {
            dadosAtualizacao
                .valorUnitarioElevador =
                valorUnitarioElevador;

            dadosAtualizacao
                .valorElevador =
                valorElevadorCorreto;

            dadosAtualizacao
                .quantidadeElevador =
                quantidadeElevador;

            dadosAtualizacao
                .qtdElevador =
                quantidadeElevador;
        }

        await atualizarPedido(
            id,
            dadosAtualizacao
        );

        console.log(
            "CORREÇÃO ELEVADOR: INGRESSO REENVIADO",
            {
                pedidoId:
                    id,

                email,

                codigoIngressoElevador:
                    codigoElevador,

                quantidadeElevador,

                valorUnitarioElevador,

                valorElevador:
                    valorElevadorCorreto,

                precoCorrigidoNoFirestore:
                    podeCorrigirPreco,
            }
        );

        return {
            ok:
                true,

            pedidoId:
                id,

            email,

            codigoIngressoElevador:
                codigoElevador,

            quantidadeElevador,

            valorUnitarioElevador,

            valorElevador:
                valorElevadorCorreto,

            precoCorrigidoNoFirestore:
                podeCorrigirPreco,
        };
    } catch (
    error: any
    ) {
        const mensagemErro =
            String(
                error?.message ||
                error ||
                "Erro desconhecido no reenvio corretivo do Elevador."
            );

        await atualizarPedido(
            id,
            {
                emailElevadorCorrecaoEnviado:
                    false,

                emailElevadorCorrecaoErro:
                    mensagemErro,

                emailElevadorCorrecaoErroEm:
                    agora,
            }
        ).catch(
            () => { }
        );

        console.error(
            "CORREÇÃO ELEVADOR: ERRO NO REENVIO",
            {
                pedidoId:
                    id,

                erro:
                    mensagemErro,
            }
        );

        throw error;
    }
}


async function gravarSeNaoPago(pedidoId: string, dados: Record<string, unknown>, sicrediTxidRecuperado?: string) {
    return runTransaction(db, async (tx) => {
        const ref = doc(db, "pedidos", pedidoId);
        const snap = await tx.get(ref);
        if (!snap.exists()) return false;
        const atual = snap.data();
        if (["pago", "reembolsado"].includes(atual.statusPagamento) ||
            (sicrediTxidRecuperado && (atual.sicrediTxid !== sicrediTxidRecuperado ||
                pedidoEncerraRecuperacaoPix(atual)))) return false;
        tx.update(ref, dados);
        return true;
    });
}

// Serializa tentativas de envio entre webhook, polling e cron. O lease permite
// nova tentativa após interrupção; o status financeiro não depende do e-mail.
async function tentarEnviarEmail(params: { pedido: any; pedidoId: string; codigoIngresso: string }) {
    const ref = doc(db, "pedidos", params.pedidoId);
    const owner = randomUUID();
    const estado = await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists()) throw new Error("Pedido não encontrado.");
        const atual = snap.data();
        if (atual.statusPagamento !== "pago") {
            console.warn("FINALIZAÇÃO: ENVIO BLOQUEADO", {
                pedidoId: params.pedidoId,
                etapa: "antes-do-email",
                statusAnterior: atual.statusPagamento,
            });
            return { status: "pagamento_pendente" as const, pedido: atual };
        }
        if (atual.emailIngressoEnviado) return { status: "enviado" as const, pedido: atual };
        if (Number(atual.emailIngressoLeaseAte || 0) > Date.now()) return { status: "ocupado" as const, pedido: atual };
        tx.update(ref, { emailIngressoLeaseOwner: owner, emailIngressoLeaseAte: Date.now() + 120000 });
        return { status: "adquirido" as const, pedido: atual };
    });
    if (estado.status !== "adquirido") return estado.status === "enviado";
    try {
        return await tentarEnviarEmailSemLease({
            ...params, pedido: { ...estado.pedido, id: params.pedidoId },
            codigoIngresso: estado.pedido.codigoIngresso || params.codigoIngresso
        });
    }
    finally {
        await runTransaction(db, async (tx) => {
            const snap = await tx.get(ref);
            if (snap.data()?.emailIngressoLeaseOwner === owner) tx.update(ref, { emailIngressoLeaseAte: 0 });
        }).catch(() => { });
    }
}