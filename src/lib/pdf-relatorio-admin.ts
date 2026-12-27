import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

type Bloco = { tipo: "texto" | "titulo"; texto: string } | { tipo: "tabela"; cabecalho: string[]; linhas: string[][] };

const limpar = (s: string) => s.replace(/\s+/g, " ").trim();

function imprimivel(el: Element) {
  const classes = Array.from(el.classList);
  if (classes.includes("print:hidden") || el.hasAttribute("hidden") || el.hasAttribute("data-excluir-pdf") || el.getAttribute("aria-hidden") === "true") return false;
  if (classes.includes("hidden") && !classes.some(c => /^print:(block|inline|flex|grid|table|inline-block)/.test(c))) return false;
  return !["SCRIPT", "STYLE", "SVG", "BUTTON", "INPUT", "SELECT", "TEXTAREA"].includes(el.tagName);
}

function textoVisivel(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent || "";
  if (!(node instanceof Element) || !imprimivel(node)) return "";
  if (node.tagName === "BR") return " ";
  const t = Array.from(node.childNodes).map(textoVisivel).join("");
  return /^(DIV|P|LI|SMALL|DT|DD)$/.test(node.tagName) ? " " + t + " " : t;
}

function tabelaDoElemento(tabela: HTMLTableElement): Bloco {
  // Alinha as células das linhas de itens que compartilham um pedido (rowspan).
  const pendentes: Array<{ texto: string; restante: number } | undefined> = [];
  let cabecalho: string[] = [];
  const linhas: string[][] = [];
  for (const tr of Array.from(tabela.rows)) {
    if (!imprimivel(tr)) continue;
    const valores: string[] = [];
    let coluna = 0;
    const repetir = () => {
      while (pendentes[coluna]?.restante) {
        const p = pendentes[coluna]!;
        valores[coluna++] = "";
        p.restante--;
      }
    };
    for (const td of Array.from(tr.cells)) {
      if (!imprimivel(td)) continue;
      repetir();
      const texto = limpar(textoVisivel(td));
      // Colspan é usado nas mensagens sem registros; permanece na primeira coluna.
      for (let c = 0; c < td.colSpan; c++) {
        valores[coluna] = c === 0 ? texto : "";
        if (td.rowSpan > 1) pendentes[coluna] = { texto: valores[coluna], restante: td.rowSpan - 1 };
        coluna++;
      }
    }
    repetir();
    if (tr.parentElement?.tagName === "THEAD") cabecalho = valores;
    else linhas.push(valores);
  }
  return { tipo: "tabela", cabecalho, linhas };
}

function blocosDoRelatorio(raiz: HTMLElement): Bloco[] {
  const blocos: Bloco[] = [];
  const adicionar = (tipo: "texto" | "titulo", s: string) => {
    const texto = limpar(s);
    if (texto) blocos.push({ tipo, texto });
  };
  function visitar(el: Element) {
    if (!imprimivel(el)) return;
    if (/^H[1-6]$/.test(el.tagName)) { adicionar("titulo", textoVisivel(el)); return; }
    if (el instanceof HTMLTableElement) { blocos.push(tabelaDoElemento(el)); return; }
    if (el instanceof HTMLDetailsElement && !el.open) {
      const resumo = el.querySelector("summary");
      if (resumo) visitar(resumo);
      return;
    }
    let buffer = "";
    const descarregar = () => { adicionar("texto", buffer); buffer = ""; };
    for (const n of Array.from(el.childNodes)) {
      if (n instanceof Element && /^(ARTICLE|SECTION|DIV|P|TABLE|DL|DT|DD|UL|OL|LI|H[1-6]|DETAILS|SUMMARY|HEADER|MAIN)$/.test(n.tagName)) {
        descarregar(); visitar(n);
      } else buffer += textoVisivel(n);
    }
    descarregar();
  }
  visitar(raiz);
  return blocos;
}

const MARGEM = 30;
const LARGURA = 842;
const ALTURA = 595;
// Helvetica cobre os caracteres de português. Substitui apenas caracteres que o PDF não codifica.
function suportado(texto: string, fonte: PDFFont) {
  return Array.from(texto.normalize("NFC").replace(/[\u{1F300}-\u{1FAFF}\uFE0F]/gu, "")).map(c => {
    try { fonte.encodeText(c); return c; } catch { return "?"; }
  }).join("");
}

function quebrar(texto: string, fonte: PDFFont, tamanho: number, largura: number) {
  const linhas: string[] = [];
  let linha = "";
  for (const palavra of suportado(texto, fonte).split(/\s+/)) {
    const candidata = linha ? linha + " " + palavra : palavra;
    if (fonte.widthOfTextAtSize(candidata, tamanho) <= largura) { linha = candidata; continue; }
    if (linha) linhas.push(linha);
    linha = "";
    for (const c of palavra) {
      if (linha && fonte.widthOfTextAtSize(linha + c, tamanho) > largura) {
        linhas.push(linha); linha = "";
      }
      linha += c;
    }
  }
  if (linha || linhas.length === 0) linhas.push(linha);
  return linhas;
}

export async function gerarPdfRelatorio(raiz: HTMLElement, titulo: string, nome: string) {
  // Snapshot síncrono e restrito ao elemento de impressão selecionado.
  const blocos = blocosDoRelatorio(raiz);
  if (!blocos.length) throw new Error("Relatório sem conteúdo");
  const pdf = await PDFDocument.create();
  const normal = await pdf.embedFont(StandardFonts.Helvetica);
  const negrito = await pdf.embedFont(StandardFonts.HelveticaBold);
  const verde = rgb(.08, .32, .18);
  const cinza = rgb(.14, .18, .18);
  let pag: PDFPage;
  let y = 0;
  function novaPagina() {
    pag = pdf.addPage([LARGURA, ALTURA]);
    pag.drawText("Parque Mundo Novo | " + suportado(titulo, negrito), { x: MARGEM, y: ALTURA - MARGEM, size: 13, font: negrito, color: verde });
    y = ALTURA - MARGEM - 23;
  }
  novaPagina();
  for (const b of blocos) {
    if (b.tipo !== "tabela") {
      const f = b.tipo === "titulo" ? negrito : normal;
      const tamanho = b.tipo === "titulo" ? 12 : 10;
      const altura = tamanho + 4;
      if (b.tipo === "titulo") y -= 5;
      const linhas = quebrar(b.texto, f, tamanho, LARGURA - 2 * MARGEM);
      if (b.tipo === "titulo" && y - altura * linhas.length - 14 < MARGEM) novaPagina();
      for (const linha of linhas) {
        if (y - altura < MARGEM) novaPagina();
        pag!.drawText(linha, { x: MARGEM, y: y - tamanho, size: tamanho, font: f, color: b.tipo === "titulo" ? verde : cinza });
        y -= altura;
      }
      y -= 2;
      continue;
    }
    const largura = LARGURA - 2 * MARGEM;
    const colunas = Math.max(b.cabecalho.length, ...b.linhas.map(l => l.length), 1);
    const tamanhos = Array.from({ length: colunas }, (_, i) => {
      const n = Math.max((b.cabecalho[i] || "").length, ...b.linhas.map(l => (l[i] || "").length), 1);
      return Math.min(40, Math.max(8, n));
    });
    const soma = tamanhos.reduce((a, v) => a + v, 0);
    const larguras = tamanhos.map(n => 38 + (largura - 38 * colunas) * n / soma);
    const tamanho = colunas > 10 ? 8 : 9;
    const alturaLinha = tamanho + 3;
    const quebrarLinha = (valores: string[], fonte: PDFFont) =>
      larguras.map((w, i) => quebrar(valores[i] || "", fonte, tamanho, w - 8));
    const cab = quebrarLinha(b.cabecalho, negrito);
    const alturaCab = Math.max(...cab.map(l => l.length)) * alturaLinha + 8;
    function desenhar(linhas: string[][], offset: number, qtd: number, forte: boolean) {
      const h = qtd * alturaLinha + 8;
      if (forte) pag!.drawRectangle({ x: MARGEM, y: y - h, width: largura, height: h, color: rgb(.88, .94, .89) });
      let x = MARGEM;
      for (let i = 0; i < colunas; i++) {
        linhas[i].slice(offset, offset + qtd).forEach((s, j) => pag!.drawText(s, { x: x + 4, y: y - tamanho - 3 - j * alturaLinha, size: tamanho, font: forte ? negrito : normal, color: cinza }));
        x += larguras[i];
      }
      y -= h;
      pag!.drawLine({ start: { x: MARGEM, y }, end: { x: MARGEM + largura, y }, thickness: .3, color: rgb(.78,.83,.79) });
    }
    const cabecalho = () => { if (b.cabecalho.length) desenhar(cab, 0, Math.max(...cab.map(l => l.length)), true); };
    if (y - alturaCab - alturaLinha - 12 < MARGEM) novaPagina();
    cabecalho();
    for (const valores of b.linhas) {
      const linhas = quebrarLinha(valores, normal);
      const total = Math.max(...linhas.map(l => l.length));
      let offset = 0;
      while (offset < total) {
        let cabem = Math.floor((y - MARGEM - 8) / alturaLinha);
        if (cabem < 1 || (offset === 0 && total <= Math.floor((ALTURA - 2*MARGEM - 23 - alturaCab - 8) / alturaLinha) && cabem < total)) {
          novaPagina(); cabecalho();
          cabem = Math.floor((y - MARGEM - 8) / alturaLinha);
        }
        const n = Math.min(total - offset, Math.max(1, cabem));
        desenhar(linhas, offset, n, false);
        offset += n;
      }
    }
    y -= 10;
  }
  const paginas = pdf.getPages();
  paginas.forEach((p, i) => p.drawText(`Página ${i+1} de ${paginas.length}`, { x: LARGURA-MARGEM-80, y: 12, size: 8, font: normal, color: cinza }));
  const bytes = await pdf.save();
  const buffer = new Uint8Array(bytes.byteLength);
  buffer.set(bytes);
  return new File([buffer.buffer], nome, { type: "application/pdf" });
}
