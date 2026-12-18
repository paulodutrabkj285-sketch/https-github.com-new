const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
function carregar(file, mocks = {}, globals = {}) {
  const src = fs.readFileSync(file, 'utf8');
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  vm.runInNewContext('(function(require,module,exports){' + out + '\n})', { URL, URLSearchParams, ...globals })(
    (id) => { assert.ok(id in mocks, id); return mocks[id]; }, module, module.exports
  );
  return module.exports;
}
const priv = carregar('src/lib/privacidade-checkout.ts');
const metricas = carregar('src/lib/checkout-metricas.ts');
test('URLs antigas mantêm navegação do pedido, sem campos pessoais, e saneamento é idempotente', () => {
  const entrada = new URLSearchParams({pedidoId:'PEDIDO_TESTE', nome:'Exemplo sem dado real', cpf:'00000000000',
    documento:'TESTE', telefone:'00000000000', email:'ficticio@invalid', tipoDocumento:'estrangeiro',
    produto:'Ingresso Parque', tipo:'carrinho', quantidadeElevador:'2', valorTotal:'240', testeEfi:'1', _rsc:'abc33'});
  const limpo = priv.sanitizarParametrosCheckout(entrada);
  assert.equal(limpo, 'pedidoId=PEDIDO_TESTE&produto=Ingresso+Parque&tipo=carrinho&quantidadeElevador=2&valorTotal=240&testeEfi=1&_rsc=abc33');
  assert.equal(priv.sanitizarParametrosCheckout(new URLSearchParams(limpo)), limpo);
  assert.equal(priv.sanitizarParametrosCheckout(new URLSearchParams({produto:'ficticio@invalid', valorTotal:'x', telefone:'123'})), '');
});
test('proxy redireciona URL antiga antes de mostrar o checkout e mantém URL limpa', () => {
  function url(v) { const a = new URL(v); a.clone = () => url(a.href); return a; }
  const proxy = carregar('src/proxy.ts', { './lib/privacidade-checkout': priv,
    'next/server': { NextResponse: { next: () => ({status:200}), redirect: (to,status)=>({status,to,headers:new Map()}) } } });
  const r = proxy.proxy({nextUrl: url('https://example.invalid/checkout/pagamento?pedidoId=PEDIDO_TESTE&email=ficticio%40invalid')});
  assert.equal(r.status, 307);
  assert.equal(r.to.search, '?pedidoId=PEDIDO_TESTE');
  assert.equal(r.headers.get('Referrer-Policy'), 'no-referrer');
  assert.equal(proxy.proxy({nextUrl:r.to}).status, 200);
});
test('evento não leva endereço com parâmetros, dados pessoais nem código; confirma só nas tentativas da aba', () => {
  const enviados = [], m = new Map();
  const cliente = carregar('src/lib/medir-checkout.ts', { './checkout-metricas': metricas }, {
    Date: { parse: Date.parse, now: () => Date.parse('2026-12-19T00:00:00Z') },
    window: { location: { hostname:'www.parquemundonovooficial.com.br', search:'?email=ficticio%40invalid' }, gtag: (...args) => enviados.push(args) },
    sessionStorage: { getItem: (k) => m.get(k), setItem: (k, v) => m.set(k,v) },
  });
  cliente.medirCheckout('pedido-ficticio', 'pagamento_confirmado', true);
  assert.equal(enviados.length, 0);
  cliente.medirCheckout('pedido-ficticio', 'checkout_aberto');
  cliente.medirCheckout('pedido-ficticio', 'checkout_aberto');
  cliente.medirCheckout('pedido-ficticio', 'pix_copiado');
  cliente.medirCheckout('pedido-ficticio', 'pagamento_confirmado', true);
  assert.equal(enviados.length, 3);
  assert.deepEqual(enviados.map(x=>x[1]), ['pmn_checkout_aberto','pmn_pix_copiado','pmn_pagamento_confirmado']);
  for (const [, , params] of enviados) {
    assert.equal(params.page_referrer, '');
    assert.doesNotMatch(JSON.stringify(params), /ficticio|cpf|email|[\?&=]/i);
  }
});
test('prévia, ambiente de teste e piloto encerrado não enviam eventos', () => {
  for (const [host, search, quando] of [
    ['preview.example.invalid', '', '2026-12-19'],
    ['www.parquemundonovooficial.com.br','?testeEfi=1','2026-12-19'],
    ['www.parquemundonovooficial.com.br','','2026-12-26'],
  ]) {
    const cliente = carregar('src/lib/medir-checkout.ts', { './checkout-metricas': metricas }, {
      Date: { parse: Date.parse, now: () => Date.parse(quando) },
      window: { location:{ hostname:host, search }, gtag: () => assert.fail('não deveria enviar') },
      sessionStorage: { getItem: () => null, setItem: () => assert.fail('não deveria gravar') },
    });
    cliente.medirCheckout('teste', 'checkout_aberto');
  }
});
