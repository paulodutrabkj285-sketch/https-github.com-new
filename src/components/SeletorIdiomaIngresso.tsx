"use client";

import { useSyncExternalStore } from "react";
import { traduzirTextoIngresso, type IdiomaIngresso } from "@/lib/idiomas-ingressos";

const chaveIdioma = "pmn.idioma.ingressos";
const eventoIdioma = "pmn:idioma-ingressos";
const opcoes = [
  { id: "pt", lang: "pt-BR", label: "Português", bandeira: "🇧🇷" },
  { id: "en", lang: "en", label: "English", bandeira: "🇺🇸" },
  { id: "es", lang: "es", label: "Español", bandeira: "🇪🇸" },
] as const;

let preferenciaDaSessao: IdiomaIngresso = "pt";
let armazenadoLocalmente = true;

function idiomaServidor(): IdiomaIngresso {
  return "pt";
}

function idiomaAtual(): IdiomaIngresso {
  if (!armazenadoLocalmente) return preferenciaDaSessao;
  try {
    const valor = window.localStorage.getItem(chaveIdioma);
    return valor === "en" || valor === "es" || valor === "pt" ? valor : "pt";
  } catch {
    return preferenciaDaSessao;
  }
}

function observarIdioma(notificar: () => void) {
  const aoAlterarStorage = (event: StorageEvent) => {
    if (event.key === chaveIdioma || event.key === null) notificar();
  };
  window.addEventListener(eventoIdioma, notificar);
  window.addEventListener("storage", aoAlterarStorage);
  return () => {
    window.removeEventListener(eventoIdioma, notificar);
    window.removeEventListener("storage", aoAlterarStorage);
  };
}

function escolherIdioma(idioma: IdiomaIngresso) {
  preferenciaDaSessao = idioma;
  try {
    window.localStorage.setItem(chaveIdioma, idioma);
    armazenadoLocalmente = true;
  } catch {
    armazenadoLocalmente = false;
  }
  window.dispatchEvent(new Event(eventoIdioma));
}

export function useIdiomaIngresso() {
  const idioma = useSyncExternalStore(observarIdioma, idiomaAtual, idiomaServidor);
  const lang = idioma === "pt" ? "pt-BR" : idioma;
  return {
    idioma,
    lang,
    t: (texto: string) => traduzirTextoIngresso(idioma, texto),
  };
}

export function SeletorIdiomaIngresso() {
  const { idioma } = useIdiomaIngresso();
  return (
    <div
      role="group"
      aria-label={idioma === "en" ? "Choose language" : idioma === "es" ? "Elegir idioma" : "Escolher idioma"}
      className="inline-flex max-w-full flex-wrap gap-1 rounded-full border border-emerald-100/80 bg-slate-100 p-1 text-slate-800"
    >
      {opcoes.map(({ id, lang, label, bandeira }) => (
        <button
          key={id}
          type="button"
          lang={lang}
          aria-label={label}
          aria-pressed={idioma === id}
          onClick={() => escolherIdioma(id)}
          className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2.5 text-sm font-black uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:px-3 ${idioma === id ? "bg-emerald-950 text-white" : "text-slate-700 hover:bg-emerald-100"}`}
        >
          <span aria-hidden="true">{bandeira}</span>
          {id}
        </button>
      ))}
    </div>
  );
}
