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
const { configurarAvisoCamping, payloadAvisoCamping, enviarAvisosCamping } = carregar("src/lib/aviso-whatsapp-camping.ts", { "server-only": {}, "./chegadas-camping": filtro });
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
const env = { CAMPING_WHATSAPP_ATIVO:"true", RESPOND_IO_TOKEN:"token-ficticio", CAMPING_WHATSAPP_DESTINATARIOS:"+550000000001,+550000000002",
    CAMPING_WHATSAPP_TEMPLATE_PAYLOAD:JSON.stringify({channelId:1,message:{type:"whatsapp_template",template:{name:"aviso_reserva_camping",language:"pt_BR",components:[{type:"body",parameters:[]}]}}}) };
test("configuração explícita, dois números e modelo separado do ingresso", () => {
    assert.equal(configurarAvisoCamping({...env,CAMPING_WHATSAPP_ATIVO:"false"}),null);
    assert.equal(configurarAvisoCamping({...env,CAMPING_WHATSAPP_DESTINATARIOS:"+550000000001,+550000000001"}),null);
    assert.equal(configurarAvisoCamping({...env,CAMPING_WHATSAPP_TEMPLATE_PAYLOAD:env.CAMPING_WHATSAPP_TEMPLATE_PAYLOAD.replace("aviso_reserva_camping","ingresso_parque_mundo_novo")}),null);
    const p = payloadAvisoCamping(configurarAvisoCamping(env),{...exemplo,nome:"NOME-SINTETICO",cpf:"CPF-SINTETICO",email:"EMAIL-SINTETICO",codigoIngresso:"PMN-123"});
    assert.equal(JSON.stringify(p.message.template.components[0].parameters.map(x=>x.text)),JSON.stringify(["22/12/2026","4","Motorhome","2"]));
    for(const segredo of ["NOME-SINTETICO","CPF-SINTETICO","EMAIL-SINTETICO","PMN-123"]) assert.ok(!JSON.stringify(p).includes(segredo));
});
test("dois envios simulados independentes, sem retentativa nem envio a pendente", async () => {
    const chamadas = [];
    const enviar = async (url, req) => { chamadas.push({url,req}); return {ok:chamadas.length === 1}; };
    const config=configurarAvisoCamping(env);
    assert.equal(await enviarAvisosCamping({...exemplo,statusPagamento:"pendente"},config,enviar),null);
    assert.equal(chamadas.length,0);
    const resultado=await enviarAvisosCamping(exemplo,config,enviar);
    assert.equal(chamadas.length,2);
    assert.equal(JSON.stringify(resultado),JSON.stringify(["aceito","falhou"]));
});
test("salva tipo escolhido e só aciona WhatsApp no ramo de compra nova gravada", () => {
    const camping=readFileSync("src/app/ingressos/camping/page.tsx","utf8");
    assert.match(camping,/quantidadePessoas,\s+tipoCamping: tipoCamping === "Motorhome"/);
    const finalizador=readFileSync("src/lib/finalizar-pagamento.ts","utf8");
    const hook=finalizador.indexOf('process.env.CAMPING_WHATSAPP_ATIVO === "true"');
    assert.ok(hook>finalizador.indexOf("if (!gravado)"));
    assert.equal(finalizador.match(/enviarAvisosCamping\(/g).length,1);
});
