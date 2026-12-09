const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
const { createElement } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

function carregar(caminho, deps = {}) {
    const { outputText } = ts.transpileModule(readFileSync(caminho, "utf8"), {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020,
            jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
        },
    });
    const module = { exports: {} };
    vm.runInNewContext("(function(require,module,exports){" + outputText + "\n})")(
        (id) => deps[id] ?? require(id), module, module.exports,
    );
    return module.exports;
}

const filtro = carregar("src/lib/chegadas-agencias.ts", {
    "./status-qr-reserva": carregar("src/lib/status-qr-reserva.ts"),
});
const { chegadasAgenciasDoDia } = filtro;
const tempo = carregar("src/lib/preco-elevador.ts", {
    "./preco-combo-elevador": {},
});
const { AvisoChegadas } = carregar("src/components/ChegadasAgenciasHoje.tsx", {
    "next/link": ({ children, ...props }) => createElement("a", props, children),
    "firebase/firestore": {},
    "@/lib/chegadas-agencias": filtro,
    "@/lib/firebase": {},
    "@/lib/preco-elevador": tempo,
});

const dia = "2026-12-09";
const exemplo = {
    id: "grupo-1", agenciaNome: "Agência de teste", codigoGrupo: "GRUPO-1",
    dataVisita: dia, totalVisitantes: 18, statusPagamento: "pago",
    statusOperacional: "reservado_pago", horaPrevista: "09:45",
};

test("separa grupos comprados ou confirmados para o dia da visita, não o dia da compra", () => {
    const grupos = chegadasAgenciasDoDia([
        { ...exemplo, createdAt: "2026-12-01T17:00:00Z" },
        { ...exemplo, id: "amanha", dataVisita: "2026-12-10", createdAt: "2026-12-09T09:00:00Z" },
        { ...exemplo, id: "abandonado", statusPagamento: "pendente", statusOperacional: "aguardando_pagamento" },
        { ...exemplo, id: "na-chegada", statusPagamento: "a_pagar_na_chegada", statusOperacional: "reservado", horaPrevista: "08:30" },
        { ...exemplo, id: "cancelado", statusOperacional: "cancelado" },
        { ...exemplo, id: "reembolsado", statusPagamento: "reembolsado" },
        { ...exemplo, id: "bloqueado", statusOperacional: "bloqueado" },
        { ...exemplo, id: "oculto", ocultarNoAdmin: true },
    ], dia);
    assert.equal(grupos.map(g => g.id).join(","), "na-chegada,grupo-1");
    assert.equal(grupos[0].pagaNaChegada, true);
    assert.equal(grupos[1].pessoas, 18);
});

test("conta crianças, não soma acessos do elevador e mantém a chegada validada", () => {
    const grupos = chegadasAgenciasDoDia([
        { ...exemplo, id: "validado", utilizadoEm: "2026-12-09T11:10:00Z",
            totalVisitantes: null, adultos: 8, idosos: 2, criancas: 3, qtdElevador: 6 },
        { ...exemplo, id: "aguardando" },
        { ...exemplo, id: "antigo", agenciaNome: "", totalVisitantes: null, horaPrevista: "errado" },
    ], dia);
    const [aguardando, antigo, validado] = grupos;
    assert.equal(aguardando.chegou, false);
    assert.equal(antigo.agencia, "Agência não identificada");
    assert.equal(antigo.pessoas, null);
    assert.equal(antigo.horario, null);
    assert.equal(validado.chegou, true);
    assert.equal(validado.pessoas, 13);
});

test("a data do aviso muda à meia-noite em Urubici, não à meia-noite UTC", () => {
    assert.equal(tempo.hojeNoParque(new Date("2026-12-10T02:59:59Z")), dia);
    assert.equal(tempo.hojeNoParque(new Date("2026-12-10T03:00:00Z")), "2026-12-10");
});

function render(reservas, override = {}) {
    return renderToStaticMarkup(createElement(AvisoChegadas, {
        reservas, dia, carregando: false, erro: false, ...override,
    }));
}

test("balão renderiza agência, data, tamanho, hora e visita validada; não mostra amanhã", () => {
    const html = render([
        exemplo,
        { ...exemplo, id: "chegou", agenciaNome: "Visitante de teste", totalVisitantes: 1, statusOperacional: "utilizado" },
        { ...exemplo, id: "amanha", agenciaNome: "Nome de amanhã", dataVisita: "2026-12-10" },
    ], { linkDetalhes: true });
    for (const label of ["Chegadas de agências hoje", "09/12/2026", "Agência de teste", "18 pessoas", "1 pessoa",
        "09:45", "Já chegou", "Aguardando chegada", "/admin/reservas-agencias#chegadas-agencias-hoje"]) {
        assert.ok(html.includes(label), "Esperava " + label);
    }
    assert.ok(!html.includes("Nome de amanhã"));
    assert.match(render([]), /Nenhum grupo de agência/);
    assert.doesNotMatch(render([], { erro: true }), /Nenhum grupo de agência/);
});
