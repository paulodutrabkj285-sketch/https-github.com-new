const CAMPOS_PUBLICOS = new Map<string, RegExp>([
  ["_rsc", /^[a-z0-9]{1,32}$/i],
  ["pedidoId", /^[A-Za-z0-9_-]{1,80}$/],
  ["produto", /^(?:Ingresso Parque|Camping|Elevador Panorâmico|Meia Entrada Idoso|Reserva de Agência - [A-Za-z0-9_-]{1,80})$/],
  ["tipo", /^(?:ingresso|parque|carrinho|camping|elevador|idoso|reserva_agencia)$/],
  ["dataVisita", /^\d{4}-\d{2}-\d{2}$/], ["dataEntrada", /^\d{4}-\d{2}-\d{2}$/],
  ["tipoCamping", /^[A-Za-z_-]{1,24}$/],
  ["status", /^Pagamento confirmado$/],
  ["testeEfi", /^(?:true|1|sim)$/i],
]);
for (const campo of [
  "quantidade", "valor", "valorTotal", "valorUnitario", "diarias", "noites", "quantidadePessoas",
  "quantidadeParque", "quantidadeElevador", "valorParque", "valorElevador", "valorUnitarioElevador", "carrinho",
]) CAMPOS_PUBLICOS.set(campo, /^\d{1,10}(?:\.\d{1,4})?$/);

export function sanitizarParametrosCheckout(entrada: URLSearchParams) {
  const saida = new URLSearchParams();
  entrada.forEach((valor, campo) => {
    if (!saida.has(campo) && CAMPOS_PUBLICOS.get(campo)?.test(valor)) saida.set(campo, valor);
  });
  return saida.toString();
}
