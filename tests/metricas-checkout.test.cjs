const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
function carregar(file, mocks, globals = {}) {
  const src = fs.readFileSync(file, 'utf8');
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  vm.runInNewContext('(function(require,module,exports){' + out + '\n})', { URL, URLSearchParams, TextEncoder, AbortSignal, Response, ...globals })(
    (id) => { assert.ok(id in mocks, id); return mocks[id]; }, module, module.exports
  );
  return module.exports;
}
const validacao = carregar('src/lib/checkout-metricas.ts', {});
const base = { etapa: 'pix_copiado', client_id: 'e882bfe4-51f5-4898-9153-5179c88a5a4d', session_id: Math.floor(Date.now() / 1000) };
test('só aceita evento enumerado e sessão pseudônima', () => {
  const r = validacao.validarMetricaCheckout(base);
  assert.equal(r.events[0].name, 'pmn_pix_copiado');
  assert.deepEqual(Object.keys(r), ['client_id', 'events']);
  for (const campo of ['cpf', 'email', 'telefone', 'pedidoId', 'page_location']) {
    assert.equal(validacao.validarMetricaCheckout({ ...base, [campo]: 'exemplo' }), null);
  }
  assert.equal(validacao.validarMetricaCheckout({ ...base, etapa: 'email@exemplo.invalid' }), null);
});
test('cliente deduplica e não passa pedido, URL nem referrer', async () => {
  const enviados = [];
  const m = new Map();
  const cliente = carregar('src/lib/medir-checkout.ts', {}, {
    window: { location: { search: '?email=ficticio%40invalid' } }, crypto: { randomUUID: () => base.client_id },
    sessionStorage: { getItem: (k) => m.get(k), setItem: (k, v) => m.set(k,v) },
    fetch: async (...args) => enviados.push(args),
  });
  cliente.medirCheckout('pedido-ficticio', 'pagamento_confirmado', true);
  assert.equal(enviados.length, 0);
  cliente.medirCheckout('pedido-ficticio', 'checkout_aberto');
  cliente.medirCheckout('pedido-ficticio', 'checkout_aberto');
  cliente.medirCheckout('pedido-ficticio', 'pagamento_confirmado', true);
  assert.equal(enviados.length, 2);
  for (const [url, cfg] of enviados) {
    assert.equal(url, '/api/checkout/metricas');
    assert.equal(cfg.referrerPolicy, 'no-referrer');
    assert.equal(cfg.credentials, 'omit');
    assert.deepEqual(Object.keys(JSON.parse(cfg.body)).sort(), ['client_id','etapa','session_id']);
    assert.doesNotMatch(cfg.body, /ficticio/);
  }
});
test('rota inativa no preview e descarta payload com dados pessoais antes de enviar', async () => {
  const env = { VERCEL_ENV: 'preview', CHECKOUT_METRICAS_GA_ID: 'G-EXEMPLO', CHECKOUT_METRICAS_GA_SECRET: 'mock', CHECKOUT_METRICAS_ATE: new Date(Date.now() + 60000).toISOString() };
  const enviados = [];
  const rota = carregar('src/app/api/checkout/metricas/route.ts', { '@/lib/checkout-metricas': validacao }, {
    process: { env }, fetch: async (...args) => { enviados.push(args); return { ok:true }; },
  });
  const req = (body) => {
    const b = JSON.stringify(body);
    const h = { origin: 'https://www.parquemundonovooficial.com.br', 'sec-fetch-site': 'same-origin', 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(b)) };
    return { headers: { get: (k) => h[k] ?? null }, text: async () => b };
  };
  assert.equal((await rota.POST(req(base))).status, 204);
  assert.equal(enviados.length, 0);
  env.VERCEL_ENV = 'production';
  assert.equal((await rota.POST(req({ ...base, email: 'ficticio@invalid' }))).status, 400);
  assert.equal(enviados.length, 0);
  assert.equal((await rota.POST(req(base))).status, 204);
  assert.equal(enviados.length, 1);
  assert.equal(JSON.parse(enviados[0][1].body).events[0].name, 'pmn_pix_copiado');
});
