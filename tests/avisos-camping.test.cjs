const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
const { createElement } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
function carregar(path, deps = {}) {
    const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), { compilerOptions: {
        module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
    }});
    const module = { exports: {} };
    vm.runInNewContext("(function(require,module,exports){" + outputText + "\n})", { AbortSignal, encodeURIComponent })(id => deps[id] ?? require(id), module, module.exports);
    return module.exports;
}
const filtro = carregar("src/lib/chegadas-camping.ts");
const { chegadasCamping } = filtro;
const { AvisoCamping } = carregar("src/components/ChegadasCamping.tsx", { "@/lib/chegadas-camping": filtro, "@/lib/preco-elevador": {} });
const dia = "2026-12-22";
const exemplo = { id: "teste", tipo: "camping", dataEntrada: dia, quantidadePessoas: 4, quantidade: 1, tipoCamping: "Motorhome", noites: 2, statusPagamento: "pago", statusOperacional: "ativo" };
test("filtra reservas pagas visíveis, usa pessoas reais e data de entrada", () => {
    const reservas = chegadasCamping([exemplo, {...exemplo,id:"barraca",dataEntrada:"2026-12-23",tipoCamping:"Barraca",quantidadePessoas:2},
      {...exemplo,id:"pendente",statusPagamento:"pendente"}, {...exemplo,id:"reembolso",statusPagamento:"reembolsado"},
      {...exemplo,id:"bloqueado",statusOperacional:"bloqueado"}, {...exemplo,id:"teste-efi",testeEfi:true},
      {...exemplo,id:"oculto",ocultarNoAdmin:true}, {...exemplo,id:"cortesia",cortesia:true},
      {...exemplo,id:"ontem",dataEntrada:"2026-12-21"}, {...exemplo,id:"parque",tipo:"parque"}, {...exemplo,id:"invalido",dataEntrada:"2026-02-31"}],dia);
    assert.equal(reservas.length,2);
    assert.equal(reservas[0].pessoas,4);
    assert.equal(reservas[0].tipo,"Motorhome");
    assert.equal(reservas[1].tipo,"Barraca");
});
test("legado não inventa tipo nem total de pessoas; painel distingue próximas entradas", () => {
    const legado = {...exemplo,id:"legado",tipoCamping:undefined,quantidadePessoas:undefined,utilizadoEm:"2026-12-22"};
    const html = renderToStaticMarkup(createElement(AvisoCamping,{dia,pedidos:[exemplo,legado,{...exemplo,id:"amanha",dataEntrada:"2026-12-23",tipoCamping:"Barraca"}],carregando:false,erro:false}));
    for(const label of ["4 pessoas","Motorhome","Barraca","Tipo de camping não informado","Pessoas não informadas","Já chegou","Próximas reservas confirmadas","23/12/2026"]) assert.ok(html.includes(label),label);
});
const agencias=carregar("src/lib/chegadas-agencias.ts",{"./status-qr-reserva":carregar("src/lib/status-qr-reserva.ts")});
const {avisoCamping,avisoAgencia}=carregar("src/lib/avisos-reservas-push.ts",{"./chegadas-camping":filtro,"./chegadas-agencias":agencias});
test("camping notifica compra confirmada, sem dados privados",()=>{
 const a=avisoCamping({...exemplo,pagamentoConfirmadoEm:"2026-12-22T18:30:00.000Z",nome:"NOME-SINTETICO",cpf:"CPF-SINTETICO",codigoIngresso:"PMN-123"});
 assert.ok(a.corpo.includes("4 pessoas"));assert.ok(a.corpo.includes("Motorhome"));
 for(const s of ["NOME-SINTETICO","CPF-SINTETICO","PMN-123"])assert.ok(!JSON.stringify(a).includes(s));
 assert.equal(avisoCamping({...exemplo,statusPagamento:"pendente",pagamentoConfirmadoEm:"2026-12-22T18:30:00.000Z"}),null);
});
test("agência ou guia a pagar na chegada e paga, não abandonada",()=>{
 const r={id:"grupo",dataVisita:"2026-12-26",totalVisitantes:25,agenciaNome:"Nome teste",statusPagamento:"a_pagar_na_chegada",statusOperacional:"reservado",createdAt:{toMillis:()=>Date.parse("2026-12-22T18:30:00.000Z")}};
 const a=avisoAgencia(r);assert.ok(a.corpo.includes("25 pessoas"));assert.ok(a.corpo.includes("Pagamento na chegada"));assert.ok(!JSON.stringify(a).includes("Nome teste"));
 assert.equal(avisoAgencia({...r,statusPagamento:"pendente"}),null);assert.equal(avisoAgencia({...r,statusOperacional:"cancelado"}),null);
 const p=avisoAgencia({...r,statusPagamento:"pago",statusOperacional:"reservado_pago",pagamentoConfirmadoEm:"2026-12-22T18:40:00.000Z"});assert.equal(p.chave,a.chave);
});
test("painel instalável separado e cron protegido",()=>{
 const m=JSON.parse(readFileSync("public/admin/painel.webmanifest","utf8"));assert.equal(m.scope,"/admin/");assert.equal(m.start_url,"/admin/dashboard");
 const sw=readFileSync("public/admin/push-sw.js","utf8");assert.ok(!sw.includes("caches.open"));
 const camping=readFileSync("src/app/ingressos/camping/page.tsx","utf8");assert.match(camping,/quantidadePessoas,\s+tipoCamping: tipoCamping === "Motorhome"/);
 const cron=readFileSync("src/app/api/admin/push/reservas/route.ts","utf8");assert.ok(cron.includes("CRON_SECRET"));assert.ok(cron.includes("reivindicar(c"));
 const api=readFileSync("src/app/api/admin/push/route.ts","utf8");assert.ok(api.includes("adminPush(req,c)"));assert.ok(api.includes("refSlot(c,slot)"));
});
