const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const vm = require('node:vm');
const ler = p => fs.readFileSync(p, 'utf8');
function carregar(p) {
  const module = { exports: {} };
  const r = ts.transpileModule(ler(p), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
  assert.equal(r.diagnostics.filter(d => d.category === ts.DiagnosticCategory.Error).length, 0);
  vm.runInNewContext(r.outputText,{exports:module.exports,module});
  return module.exports;
}
test('mantém categoria legada e preço de R$30; exibe a meia-entrada inclusiva', () => {
  const {nomePublicoProdutoIngresso} = carregar('src/lib/nome-produto-ingresso.ts');
  assert.equal(nomePublicoProdutoIngresso('Meia Entrada Idoso'),'Meia-entrada: Idosos e PcD');
  assert.equal(nomePublicoProdutoIngresso('Ingresso Parque'),'Ingresso Parque');
  assert.equal(nomePublicoProdutoIngresso('Elevador Panorâmico'),'Elevador Panorâmico');
  const form=ler('src/app/ingressos/idoso/page.tsx');
  assert.match(form,/const valorUnitario = 30/);
  assert.match(form,/produto:\s*"Meia Entrada Idoso"/);
  assert.match(form,/tipo:\s*"idoso"/);
  assert.match(form,/condição de pessoa com deficiência/);
  assert.doesNotMatch(form,/comprovar a idade do visitante na entrada/);
  assert.match(ler('src/app/ingressos/page.tsx'),/titulo: "Meia-entrada: Idosos e PcD"/);
  for (const p of ['src/app/checkout/resumo/page.tsx','src/app/checkout/pagamento/page.tsx','src/lib/email.ts','src/lib/pdf.ts']) {
    assert.match(ler(p),/nomePublicoProdutoIngresso\(/);
  }
});
test('cópia de compra tem tradução PT/EN/ES', () => {
  const {traduzirTextoIngresso} = carregar('src/lib/idiomas-ingressos.ts');
  const titulo='Meia-entrada: Idosos e PcD';
  assert.equal(traduzirTextoIngresso('pt',titulo),titulo);
  assert.match(traduzirTextoIngresso('en',titulo),/disabilities/);
  assert.match(traduzirTextoIngresso('es',titulo),/discapacidad/);
  for (const p of ['src/app/ingressos/idoso/page.tsx','src/app/ingressos/page.tsx']) {
    const chaves=[...ler(p).matchAll(/t\("([^"\n]*(?:PcD|pessoa com deficiência)[^"\n]*)"\)/g)].map(m=>m[1]);
    assert.ok(chaves.length>0);
    for (const chave of chaves) { assert.notEqual(traduzirTextoIngresso('en',chave),chave); assert.notEqual(traduzirTextoIngresso('es',chave),chave); }
  }
});
