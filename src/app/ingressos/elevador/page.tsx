"use client";
import { sanitizarParametrosCheckout } from "@/lib/privacidade-checkout";
import { SeletorIdiomaIngresso, useIdiomaIngresso } from "@/components/SeletorIdiomaIngresso";
import { elevadorReaberto, vendasElevadorSuspensas, avisoElevador, AVISO_ACEITE_ELEVADOR, textoCienciaElevador, dadosCienciaElevador, dataVisitaElevadorDisponivel, dataLimiteElevador, avisoDataElevador, janelaExcepcionalElevador, DATA_ELEVADOR_JANELA_EXTRA, AVISO_ELEVADOR_JANELA_EXTRA } from "@/lib/preco-elevador";
import PromocaoElevador from "@/components/PromocaoElevador";

import {
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";

import { criarPedido } from "@/lib/pedidos";

import { calcularPrecoElevador, VALOR_UNITARIO_ELEVADOR } from "@/lib/preco-elevador";

type TipoDocumento = "cpf" | "estrangeiro";

type TipoDocumentoEstrangeiro =
  | "identidade_nacional"
  | "passaporte"
  | "outro";

export default function ElevadorPage() {
  const { lang, t } = useIdiomaIngresso();
  const router = useRouter();

  const [aceiteDataElevador, setAceiteDataElevador] = useState("");
  const [nome, setNome] = useState("");

  const [tipoDocumento, setTipoDocumento] =
    useState<TipoDocumento>("cpf");

  const [cpf, setCpf] = useState("");

  const [paisDocumento, setPaisDocumento] =
    useState("");

  const [
    tipoDocumentoEstrangeiro,
    setTipoDocumentoEstrangeiro,
  ] =
    useState<TipoDocumentoEstrangeiro>(
      "identidade_nacional"
    );

  const [
    documentoEstrangeiro,
    setDocumentoEstrangeiro,
  ] = useState("");

  const [telefone, setTelefone] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [dataVisita, setDataVisita] =
    useState("");

  const [quantidade, setQuantidade] =
    useState(1);

  const [salvando, setSalvando] =
    useState(false);

  const dataMinimaVisita =
    useMemo(() => {
      const agora =
        new Date();

      const ano =
        agora.getFullYear();

      const mes =
        String(
          agora.getMonth() + 1
        ).padStart(
          2,
          "0"
        );

      const dia =
        String(
          agora.getDate()
        ).padStart(
          2,
          "0"
        );

      return `${ano}-${mes}-${dia}`;
    }, []);

  const valorUnitario = VALOR_UNITARIO_ELEVADOR;
  const { valorTotal, desconto } = useMemo(
    () => calcularPrecoElevador(quantidade), [quantidade]
  );

  const valorTotalFormatado =
    valorTotal.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  const valorUnitarioFormatado =
    valorUnitario.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  function limparCpf(valor: string) {
    return valor.replace(/\D/g, "");
  }

  function normalizarDocumentoEstrangeiro(
    valor: string
  ) {
    return String(valor || "")
      .trim()
      .replace(/\s+/g, " ");
  }

  function normalizarPais(valor: string) {
    return String(valor || "")
      .trim()
      .replace(/\s+/g, " ");
  }

  function normalizarEmail(valor: string) {
    return String(valor || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "");
  }

  function emailTemFormatoValido(
    valor: string
  ) {
    const emailNormalizado =
      normalizarEmail(valor);

    const regexEmail =
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    return regexEmail.test(
      emailNormalizado
    );
  }

  function sugerirCorrecaoEmail(
    valor: string
  ) {
    const emailNormalizado =
      normalizarEmail(valor);

    const partes =
      emailNormalizado.split("@");

    if (partes.length !== 2) {
      return null;
    }

    const usuario = partes[0];
    const dominio = partes[1];

    const correcoes: Record<
      string,
      string
    > = {
      "gmai.com": "gmail.com",
      "gmial.com": "gmail.com",
      "gamil.com": "gmail.com",
      "gmail.con": "gmail.com",
      "gmail.co": "gmail.com",
      "gmail.cm": "gmail.com",
      "gmail.om": "gmail.com",
      "gmail.cim": "gmail.com",
      "gmail.comm": "gmail.com",
      "gmail.com.br": "gmail.com",

      "hotmai.com": "hotmail.com",
      "hotmal.com": "hotmail.com",
      "hotamil.com": "hotmail.com",
      "hotmail.con": "hotmail.com",
      "hotmail.co": "hotmail.com",
      "hotmail.cm": "hotmail.com",
      "hotmail.om": "hotmail.com",

      "outlok.com": "outlook.com",
      "outloo.com": "outlook.com",
      "outlook.con": "outlook.com",
      "outlook.co": "outlook.com",
      "outlook.cm": "outlook.com",

      "yaho.com": "yahoo.com",
      "yahho.com": "yahoo.com",
      "yahoo.con": "yahoo.com",
      "yahoo.co": "yahoo.com",
      "yahoo.cm": "yahoo.com",

      "iclod.com": "icloud.com",
      "icoud.com": "icloud.com",
      "icloud.con": "icloud.com",
      "icloud.co": "icloud.com",
      "icloud.cm": "icloud.com",
    };

    const dominioCorreto =
      correcoes[dominio];

    if (!dominioCorreto) {
      return null;
    }

    return `${usuario}@${dominioCorreto}`;
  }

  function nomeTipoDocumentoEstrangeiro() {
    if (
      tipoDocumentoEstrangeiro ===
      "passaporte"
    ) {
      return "Passaporte";
    }

    if (
      tipoDocumentoEstrangeiro ===
      "outro"
    ) {
      return "Outro documento oficial";
    }

    return "Documento nacional de identidade";
  }

  async function continuarParaResumo() {
    if (vendasElevadorSuspensas()) { alert(avisoElevador()); return; }
    if (!dataVisitaElevadorDisponivel(dataVisita)) { alert(avisoDataElevador()); return; }
    if (!dataVisita || aceiteDataElevador !== dataVisita) { alert(AVISO_ACEITE_ELEVADOR); return; }
    const nomeFinal =
      nome.trim();

    const cpfLimpo =
      limparCpf(cpf);

    const emailNormalizado =
      normalizarEmail(email);

    const paisFinal =
      normalizarPais(
        paisDocumento
      );

    const documentoFinal =
      tipoDocumento === "cpf"
        ? cpfLimpo
        : normalizarDocumentoEstrangeiro(
          documentoEstrangeiro
        );

    if (
      !nomeFinal ||
      !telefone.trim() ||
      !emailNormalizado ||
      !dataVisita
    ) {
      alert(
        t("Preencha todos os campos antes de continuar.")
      );

      return;
    }

    if (
      dataVisita <
      dataMinimaVisita
    ) {
      alert(
        t("A data da visita não pode ser anterior a hoje.\n\nEscolha a data de hoje ou uma data futura.")
      );

      setDataVisita("");

      return;
    }

    /*
     * BRASILEIRO
     */
    if (
      tipoDocumento === "cpf"
    ) {
      if (!cpfLimpo) {
        alert(
          t("Informe o CPF do comprador.")
        );

        return;
      }

      if (
        cpfLimpo.length !== 11
      ) {
        alert(
          t("CPF inválido. Digite os 11 números do CPF.")
        );

        return;
      }
    }

    /*
     * ESTRANGEIRO
     */
    if (
      tipoDocumento ===
      "estrangeiro"
    ) {
      if (!paisFinal) {
        alert(
          t("Informe o país de origem.")
        );

        return;
      }

      if (!documentoFinal) {
        alert(
          t("Informe o número do documento de identificação.")
        );

        return;
      }

      if (
        documentoFinal.length < 3
      ) {
        alert(
          t("Documento inválido. Confira o número informado.")
        );

        return;
      }
    }

    /*
     * VALIDAR E-MAIL
     */
    if (
      !emailTemFormatoValido(
        emailNormalizado
      )
    ) {
      alert(
        t("E-mail inválido.\n\nConfira o endereço informado antes de continuar.")
      );

      return;
    }

    const emailSugerido =
      sugerirCorrecaoEmail(
        emailNormalizado
      );

    if (emailSugerido) {
      alert(
        `Confira seu e-mail antes de continuar.\n\n` +
        `Você informou:\n${emailNormalizado}\n\n` +
        `Você quis dizer:\n${emailSugerido}\n\n` +
        `Corrija o e-mail para continuar.`
      );

      setEmail(emailSugerido);

      return;
    }

    if (
      email !==
      emailNormalizado
    ) {
      setEmail(
        emailNormalizado
      );
    }

    try {
      setSalvando(true);

      const dadosPedido = {
        produto:
          "Elevador Panorâmico",

        tipo:
          "elevador",

        nome:
          nomeFinal,

        cpf:
          tipoDocumento === "cpf"
            ? cpfLimpo
            : "",

        tipoDocumento,

        documento:
          documentoFinal,

        paisDocumento:
          tipoDocumento === "cpf"
            ? "Brasil"
            : paisFinal,

        tipoDocumentoEstrangeiro:
          tipoDocumento ===
            "estrangeiro"
            ? tipoDocumentoEstrangeiro
            : "",

        telefone:
          telefone.trim(),

        email:
          emailNormalizado,

        dataVisita,
        ...dadosCienciaElevador(dataVisita),

        quantidade,

        origem: "site" as const,

        valorUnitario,

        valorTotal,

        statusPagamento:
          "pendente",

        statusOperacional:
          "ativo",

        pagbankCheckoutId:
          "",

        pagbankReferenceId:
          "",

        pagbankPayUrl:
          "",

        pagbankStatus:
          "",

        codigoIngresso:
          "",

        qrCodeIngresso:
          "",
      };

      const pedidoId =
        await criarPedido(
          dadosPedido
        );

      const params =
        new URLSearchParams({
          pedidoId,

          produto:
            "Elevador Panorâmico",

          tipo:
            "elevador",

          nome:
            nomeFinal,

          cpf:
            tipoDocumento ===
              "cpf"
              ? cpfLimpo
              : "",

          tipoDocumento,

          documento:
            documentoFinal,

          paisDocumento:
            tipoDocumento ===
              "cpf"
              ? "Brasil"
              : paisFinal,

          tipoDocumentoEstrangeiro:
            tipoDocumento ===
              "estrangeiro"
              ? tipoDocumentoEstrangeiro
              : "",

          telefone:
            telefone.trim(),

          email:
            emailNormalizado,

          dataVisita,

          quantidade:
            String(
              quantidade
            ),

          valorUnitario:
            String(
              valorUnitario
            ),

          valorTotal:
            String(
              valorTotal
            ),
        });

      router.push(
        `/checkout/resumo?${sanitizarParametrosCheckout(params)}`
      );
    } catch (error) {
      console.error(
        "Erro ao salvar pedido:",
        error
      );

      alert(
        t("Não foi possível salvar o pedido.")
      );
    } finally {
      setSalvando(false);
    }
  }

  if (vendasElevadorSuspensas()) return (
    <main lang={lang} className="min-h-screen bg-emerald-950 px-4 py-12 text-white">
      <section className="mx-auto max-w-2xl rounded-3xl border border-amber-300/40 bg-white p-6 text-slate-900 shadow-2xl sm:p-10">
        <img src="/logo-final.png" alt="Parque Mundo Novo" className="mb-6 h-20 w-20 object-contain" />
        <p className="text-sm font-black uppercase tracking-widest text-amber-800">{t("Vendas temporariamente suspensas")}</p>
        <div className="mb-3"><SeletorIdiomaIngresso /></div>
              <h1 className="mt-3 text-3xl font-black text-emerald-900">{t("Elevador Panorâmico — vendas suspensas")}</h1>
        <p className="mt-4 leading-relaxed">{t(avisoElevador())}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="/ingressos/parque" className="rounded-xl bg-emerald-800 px-5 py-3 font-bold text-white">{t("Comprar ingresso do Parque")}</a>
          <a href="/ingressos" className="rounded-xl border border-emerald-800 px-5 py-3 font-bold text-emerald-900">{t("Voltar ao site")}</a>
        </div>
      </section>
    </main>
  );

  return (
    <main lang={lang}
      className="relative min-h-screen overflow-hidden bg-cover bg-center bg-no-repeat px-4 py-8 text-white"
      style={{
        backgroundImage:
          "url('/fotos/elevador-novo.png')",
      }}
    >
      <div className="absolute inset-0 bg-black/45" />

      <div className="relative z-10 mx-auto max-w-6xl">

        <section className="rounded-3xl border border-white/20 bg-emerald-950/70 p-6 shadow-2xl backdrop-blur-md sm:p-8">

          <div className="flex flex-col items-center gap-6 text-center md:flex-row md:text-left">

            <div className="flex w-full max-w-[180px] items-center justify-center rounded-2xl border border-white/20 bg-white/10 p-4">

              <img
                src="/logo-final.png"
                alt={t("Logo Parque Mundo Novo")}
                className="w-full max-w-[140px] rounded-xl"
              />

            </div>

            <div>

              <div className="mb-3"><SeletorIdiomaIngresso /></div>
              <h1 className="text-4xl font-bold drop-shadow-lg sm:text-5xl">{t("Elevador Panorâmico")}</h1>

              <p className="mt-4 max-w-3xl text-lg leading-relaxed text-white/90 sm:text-xl">{t("Viva uma experiência incrível com vista panorâmica do Parque Mundo Novo.")}</p>

              <p className="mt-3 text-sm text-white/80">{t("O QR Code do ingresso será liberado após confirmação do pagamento.")}</p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">

                <div className="rounded-2xl border border-emerald-300/30 bg-white/10 p-4 text-sm font-semibold text-emerald-50">{t("🔒 Compra segura via Pix ou cartão, com confirmação automática.")}</div>

                <div className="rounded-2xl border border-emerald-300/30 bg-white/10 p-4 text-sm font-semibold text-emerald-50">{t("🌎 Visitantes de qualquer país podem comprar sem CPF brasileiro.")}</div>

              </div>

            </div>

          </div>

        </section>

<div role="status" className={elevadorReaberto() ? "mt-5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4 text-emerald-950 shadow-sm sm:p-5" : "mt-5 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-amber-950 shadow-sm sm:p-5"}>
            <p className="text-base font-black">{t(elevadorReaberto() ? "O Elevador Panorâmico voltou!" : "⚠️ Aviso importante — Elevador Panorâmico")}</p>
            <p className="mt-2 text-sm leading-relaxed">{t(avisoElevador())}</p>
            <p className="mt-2 text-sm font-bold">{t("O Parque Mundo Novo permanece aberto normalmente.")}</p>
          </div>
        <PromocaoElevador />

        <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">

          <div className="rounded-3xl border border-white/20 bg-white/95 p-6 text-gray-900 shadow-2xl backdrop-blur-md">

            <h2 className="mb-6 text-3xl font-bold text-[#166534]">{t("Dados da compra")}</h2>

            <div className="mb-6 rounded-2xl border border-orange-300 bg-orange-50 p-4 text-sm leading-relaxed text-orange-950">

              <p className="mb-2 font-black">{t("⚠️ Atenção")}</p>

              <ul className="list-disc space-y-2 pl-5">

                <li>{t("Este ingresso é válido exclusivamente para o")}{" "}
                  <strong>{t("Elevador Panorâmico")}</strong>
                  .
                </li>

                <li>{t("O Elevador Panorâmico não substitui o ingresso de entrada do Parque Mundo Novo.")}</li>

                <li>{t("Para utilizar o elevador é necessário possuir também um ingresso válido de acesso ao parque.")}</li>

              </ul>

            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              <Campo label={t("Nome completo")}>

                <input
                  type="text"
                  value={nome}
                  onChange={(e) =>
                    setNome(
                      e.target.value
                    )
                  }
                  placeholder={t("Digite seu nome")}
                  autoComplete="name"
                  className={inputClass}
                />

              </Campo>

              <Campo label={t("Nacionalidade / documento")}>

                <select
                  value={
                    tipoDocumento
                  }
                  onChange={(e) => {
                    const novoTipo =
                      e.target
                        .value as TipoDocumento;

                    setTipoDocumento(
                      novoTipo
                    );

                    setCpf("");

                    setPaisDocumento("");

                    setDocumentoEstrangeiro(
                      ""
                    );

                    setTipoDocumentoEstrangeiro(
                      "identidade_nacional"
                    );
                  }}
                  className={
                    inputClass
                  }
                >

                  <option value="cpf">{t("Brasileiro — CPF")}</option>

                  <option value="estrangeiro">{t("Estrangeiro — Documento de identificação")}</option>

                </select>

              </Campo>

              {tipoDocumento ===
                "cpf" ? (

                <Campo label="CPF">

                  <input
                    type="text"
                    value={cpf}
                    onChange={(e) =>
                      setCpf(
                        e.target.value
                          .replace(
                            /\D/g,
                            ""
                          )
                          .slice(
                            0,
                            11
                          )
                      )
                    }
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder={t("Digite os 11 números do CPF")}
                    className={
                      inputClass
                    }
                  />

                </Campo>

              ) : (

                <>

                  <Campo label={t("País de origem")}>

                    <input
                      type="text"
                      value={
                        paisDocumento
                      }
                      onChange={(e) =>
                        setPaisDocumento(
                          e.target.value.slice(
                            0,
                            60
                          )
                        )
                      }
                      placeholder={t("Ex.: Argentina, Uruguai, Estados Unidos")}
                      autoComplete="country-name"
                      className={
                        inputClass
                      }
                    />

                    <p className="mt-2 text-xs text-gray-500">{t("Informe o país do documento utilizado na compra.")}</p>

                  </Campo>

                  <Campo label={t("Tipo de documento")}>

                    <select
                      value={
                        tipoDocumentoEstrangeiro
                      }
                      onChange={(e) =>
                        setTipoDocumentoEstrangeiro(
                          e.target
                            .value as TipoDocumentoEstrangeiro
                        )
                      }
                      className={
                        inputClass
                      }
                    >

                      <option value="identidade_nacional">{t("Documento nacional de identidade")}</option>

                      <option value="passaporte">{t("Passaporte")}</option>

                      <option value="outro">{t("Outro documento oficial")}</option>

                    </select>

                  </Campo>

                  <Campo label={t("Número do documento")}>

                    <input
                      type="text"
                      value={
                        documentoEstrangeiro
                      }
                      onChange={(e) =>
                        setDocumentoEstrangeiro(
                          e.target.value.slice(
                            0,
                            60
                          )
                        )
                      }
                      autoCorrect="off"
                      spellCheck={false}
                      autoComplete="off"
                      placeholder={t("Digite o número do documento")}
                      className={
                        inputClass
                      }
                    />

                    <p className="mt-2 text-xs text-gray-500">{t("Informe exatamente como aparece no documento. Letras, números e hífens são aceitos.")}</p>

                  </Campo>

                </>

              )}

              <Campo label={t("Telefone / WhatsApp")}>

                <input
                  type="tel"
                  value={telefone}
                  onChange={(e) =>
                    setTelefone(
                      e.target.value
                    )
                  }
                  placeholder={
                    tipoDocumento ===
                      "estrangeiro"
                      ? t("Ex.: +54 9 11 1234-5678")
                      : t("Digite seu telefone")
                  }
                  autoComplete="tel"
                  className={inputClass}
                />

                {tipoDocumento ===
                  "estrangeiro" && (

                    <p className="mt-2 text-xs text-gray-500">{t("Pode informar telefone internacional com código do país.")}</p>

                  )}

              </Campo>

              <Campo label={t("E-mail")}>

                <input
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(
                      e.target.value.toLowerCase()
                    )
                  }
                  onBlur={() =>
                    setEmail(
                      normalizarEmail(
                        email
                      )
                    )
                  }
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  inputMode="email"
                  autoComplete="email"
                  placeholder={t("Digite seu e-mail")}
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-gray-500">{t("Confira o e-mail. O ingresso também será enviado para este endereço.")}</p>

              </Campo>

              <Campo label={t("Data da visita")}>

                <input
                  type="date"
                  value={dataVisita}
                  min={janelaExcepcionalElevador() ? DATA_ELEVADOR_JANELA_EXTRA : dataMinimaVisita}
                  max={dataLimiteElevador()}
                  onChange={(e) => { setAceiteDataElevador(""); setDataVisita(e.target.value); }}
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-gray-500">{t(elevadorReaberto() ? "Escolha a data desejada. O ingresso do Elevador tem validade de 12 meses." : janelaExcepcionalElevador() ? AVISO_ELEVADOR_JANELA_EXTRA : "Escolha a data desejada. Durante a manutenção, o ingresso poderá ser utilizado em outra data, dentro dos 12 meses de validade.")}</p>

              </Campo>

              <Campo label={t("Quantidade de ingressos")}>

                <div className="flex items-center justify-between rounded-2xl border border-gray-300 bg-white px-3 py-3 shadow-sm">

                  <button
                    type="button"
                    onClick={() =>
                      setQuantidade(
                        (q) =>
                          Math.max(
                            1,
                            q - 1
                          )
                      )
                    }
                    className={
                      contadorClass
                    }
                  >
                    -
                  </button>

                  <span className="text-2xl font-bold text-gray-900">
                    {quantidade}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setQuantidade(
                        (q) =>
                          q + 1
                      )
                    }
                    className={
                      contadorClass
                    }
                  >
                    +
                  </button>

                </div>

              </Campo>

            </div>

            {tipoDocumento ===
              "estrangeiro" && (

                <div className="mt-6 rounded-2xl border border-cyan-300 bg-cyan-50 p-4 text-sm leading-relaxed text-cyan-950">

                  <p className="font-black">{t("🌎 Visitante estrangeiro")}</p>

                  <p className="mt-2">{t("Não é necessário possuir CPF brasileiro. Informe o documento oficial que você utilizará para se identificar durante a visita.")}</p>

                  <p className="mt-2">{t("São aceitos no cadastro documentos nacionais de identidade, passaporte ou outro documento oficial.")}</p>

                </div>

              )}

          </div>

          <aside className="rounded-3xl border border-white/20 bg-white/95 p-6 text-gray-900 shadow-2xl backdrop-blur-md lg:sticky lg:top-5">

            <h2 className="mb-6 text-3xl font-bold text-[#166534]">{t("Resumo")}</h2>

            <div className="space-y-3 text-base">

              <p>
                <strong>{t("Produto:")}</strong>{" "}{t("Elevador Panorâmico")}</p>

              <p>
                <strong>{t("Valor unitário:")}</strong>{" "}
                {valorUnitarioFormatado}
              </p>

              <p>
                <strong>{t("Quantidade:")}</strong>{" "}
                {quantidade}
              </p>

              <p>
                <strong>{t("Data da visita:")}</strong>{" "}
                {dataVisita ||
                  "Não informada"}
              </p>

              <p>
                <strong>{t("Identificação:")}</strong>{" "}
                {tipoDocumento ===
                  "cpf"
                  ? t("CPF brasileiro")
                  : nomeTipoDocumentoEstrangeiro()}
              </p>

              {tipoDocumento ===
                "estrangeiro" &&
                paisDocumento && (

                  <p>
                    <strong>{t("País:")}</strong>{" "}
                    {paisDocumento}
                  </p>

                )}

            </div>

            {desconto > 0 && (
              <p className="mt-4 font-bold text-emerald-700">{t("Desconto Combo: −")}{desconto.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </p>
            )}
            <hr className="my-6 border-gray-300" />

            <p className="mb-6 text-4xl font-bold text-[#166534]">
              {valorTotalFormatado}
            </p>

            <label className="mb-4 flex items-start gap-3 rounded-xl border-2 border-amber-400 bg-amber-50 p-4 text-sm font-semibold text-amber-950">
              <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-green-600" checked={aceiteDataElevador === dataVisita && Boolean(dataVisita)} onChange={e => setAceiteDataElevador(e.target.checked ? dataVisita : "")} disabled={!dataVisita} />
              <span>{t(textoCienciaElevador())}</span>
            </label>
            <button
              type="button"
              onClick={
                continuarParaResumo
              }
              disabled={salvando || !dataVisitaElevadorDisponivel(dataVisita) || aceiteDataElevador !== dataVisita}
              className="w-full rounded-2xl bg-green-600 px-5 py-4 text-lg font-bold text-white shadow-lg transition hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-70"
            >

              {salvando
                ? t("Salvando pedido...")
                : t("Continuar para pagamento")}

            </button>

            <p className="mt-4 text-sm leading-relaxed text-gray-500">{t("O ingresso será liberado somente após confirmação automática do pagamento.")}</p>

            <p className="mt-3 text-xs leading-relaxed text-gray-500">{t("Ao prosseguir com a compra, você declara estar ciente das regras de utilização, da política de cancelamento e das informações específicas do ingresso selecionado.")}</p>

          </aside>

        </section>

      </div>

    </main>
  );
}

function Campo({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>

      <label className="mb-2 block font-semibold text-gray-700">
        {label}
      </label>

      {children}

    </div>
  );
}

const inputClass =
  "w-full rounded-2xl border border-gray-300 bg-white px-4 py-4 text-base outline-none transition focus:border-[#166534] focus:ring-2 focus:ring-[#166534]/20";

const contadorClass =
  "flex h-12 w-12 items-center justify-center rounded-2xl bg-[#166534] text-2xl font-bold text-white transition hover:bg-[#14532d]";