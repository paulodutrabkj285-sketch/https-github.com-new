// Arquivos preparados no cliente: sem nova consulta/rota de dados.
export async function salvarArquivo(arquivo: File): Promise<void> {
  if (typeof navigator.share === "function" && typeof navigator.canShare === "function") {
    try {
      if (navigator.canShare({ files: [arquivo] })) {
        await navigator.share({ files: [arquivo] });
        return;
      }
    } catch (erro) {
      if (erro instanceof Error && erro.name === "AbortError") return;
      // Alguns navegadores declaram suporte, mas rejeitam um tipo de arquivo.
    }
  }
  const url = URL.createObjectURL(arquivo);
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = arquivo.name;
    a.rel = "noopener";
    document.body.appendChild(a);
    try { a.click(); } finally { a.remove(); }
  } finally {
    // Safari pode precisar ler o Blob após o clique.
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
}

export function arquivoCSV(conteudo: string, nome: string) {
  return new File(["\ufeff" + conteudo], nome, { type: "text/csv;charset=utf-8" });
}
