// Mantém o identificador legado de meia-entrada no banco e nos relatórios.
export function nomePublicoProdutoIngresso(produto: string): string {
    return produto === "Meia Entrada Idoso" ? "Meia-entrada: Idosos e PcD" : produto;
}
