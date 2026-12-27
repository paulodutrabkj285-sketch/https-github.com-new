const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const ts = require("typescript");
const { PDFDocument } = require("pdf-lib");

function carregar(path, globals = {}, extra = "") {
    const { outputText } = ts.transpileModule(readFileSync(path, "utf8") + extra, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
    });
    const module = { exports: {} };
    new Function("require", "module", "exports", ...Object.keys(globals), outputText)(
        require, module, module.exports, ...Object.values(globals)
    );
    return module.exports;
}

class Texto {
    constructor(s) { this.nodeType = 3; this.textContent = s; }
}
class Elemento {
    constructor(tag, classes = "", filhos = [], attrs = []) {
        this.tagName = tag;
        this.classList = classes.split(" ").filter(Boolean);
        this.attrs = new Set(attrs);
        this.childNodes = filhos.map(x => typeof x === "string" ? new Texto(x) : x);
        for (const ch of this.childNodes) if (ch instanceof Elemento) ch.parentElement = this;
    }
    hasAttribute(a) { return this.attrs.has(a); }
    getAttribute() { return null; }
    querySelector() { return null; }
}
class Tabela extends Elemento {
    constructor(filhos) {
        super("TABLE", "", filhos);
        this.rows = filhos.flatMap(x => x.childNodes);
    }
}
class Detalhes extends Elemento {}
const el = (tag, cls="", children=[], attrs=[]) => new Elemento(tag, cls, children, attrs);
const td = (valor, rowSpan=1, colSpan=1) => Object.assign(el("TD", "", [valor]), { rowSpan, colSpan });
const tr = (cells) => Object.assign(el("TR", "", cells), { cells });

test("PDF real pagina relatório de impressão sem expor controles ou widgets", async () => {
    const raiz = el("ARTICLE", "hidden print:block", [
        el("H1", "", ["Resumo do dia"]),
        el("DIV", "print:hidden", ["DADOS DE CONTROLE"]),
        el("DIV", "", ["DADOS DO WIDGET"], ["data-excluir-pdf"]),
        el("DIV", "", ["Receita: ", el("SPAN", "print:hidden", ["R$ •••"]), el("SPAN", "hidden print:inline", ["R$ 120,00"])]),
        new Tabela([
            el("THEAD", "", [tr([td("Pedido"), td("Produto"), td("Valor")])]),
            el("TBODY", "", [
                tr([td("SINTETICO", 2), td("Parque"), td("R$ 120,00", 2)]),
                tr([td("Elevador")]),
                ...Array.from({length: 150}, (_, i) => tr([td("PED"+i), td("Produto sintético "+i), td("R$ 10,00")])),
            ]),
        ]),
    ]);
    const m = carregar("src/lib/pdf-relatorio-admin.ts", {
        Element: Elemento, HTMLTableElement: Tabela, HTMLDetailsElement: Detalhes, Node: { TEXT_NODE: 3 }
    }, "\nexport { blocosDoRelatorio };");
    const b = m.blocosDoRelatorio(raiz);
    assert.equal(b[1].texto, "Receita: R$ 120,00");
    assert.equal(b[2].linhas[1][0], "");
    assert.equal(b[2].linhas[1][1], "Elevador");
    assert.equal(b[2].linhas[1][2], "");
    assert.equal(b[2].linhas.length, 152);
    assert(!JSON.stringify(b).includes("DADOS DE CONTROLE"));
    assert(!JSON.stringify(b).includes("DADOS DO WIDGET"));
    const arquivo = await m.gerarPdfRelatorio(raiz, "Vendas do Dia", "sintetico.pdf");
    assert.equal(arquivo.name, "sintetico.pdf");
    assert.equal(arquivo.type, "application/pdf");
    const doc = await PDFDocument.load(await arquivo.arrayBuffer());
    assert(doc.getPageCount() > 2);
});

test("CSV mantém bytes BOM e permite compartilhar, cancelar, baixar", async () => {
    let shared = 0, downloads = 0, revoked = 0;
    const navigator = { canShare: () => true, share: async () => { shared++; } };
    const URL = { createObjectURL: () => "blob:teste", revokeObjectURL: () => { revoked++; } };
    const document = { createElement: () => ({ click() { downloads++; }, remove() {} }), body: { appendChild() {} } };
    const window = { setTimeout(fn, delay) { assert(delay >= 60000); fn(); } };
    const m = carregar("src/lib/salvar-relatorio.ts", { navigator, URL, document, window });
    const csv = m.arquivoCSV("teste;123", "teste.csv");
    assert.deepEqual(Array.from(new Uint8Array(await csv.arrayBuffer()).slice(0, 3)), [239,187,191]);
    assert.equal(csv.name, "teste.csv");
    assert.equal(await csv.text(), "teste;123");
    await m.salvarArquivo(csv);
    assert.equal(shared, 1);
    assert.equal(downloads, 0);
    navigator.share = () => Promise.reject(Object.assign(new Error("cancelou"), { name: "AbortError" }));
    await m.salvarArquivo(csv);
    assert.equal(downloads, 0);
    navigator.canShare = () => false;
    await m.salvarArquivo(csv);
    assert.equal(downloads, 1);
    assert.equal(revoked, 1);
});
