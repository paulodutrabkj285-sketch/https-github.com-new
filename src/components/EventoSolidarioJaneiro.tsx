"use client";
import { useEffect, useState } from "react";
import { useIdiomaIngresso } from "@/components/SeletorIdiomaIngresso";

const inicioEvento = Date.parse("2027-01-02T00:00:00-03:00");
const fimDivulgacao = Date.parse("2027-01-03T00:00:00-03:00");

export default function EventoSolidarioJaneiro() {
  const { t } = useIdiomaIngresso();
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const atualizar = () => {
      clearTimeout(timer);
      const agora = Date.now();
      setVisivel(agora >= inicioEvento && agora < fimDivulgacao);
      if (agora < fimDivulgacao) {
        timer = setTimeout(atualizar, (agora < inicioEvento ? inicioEvento : fimDivulgacao) - agora);
      }
    };
    atualizar();
    document.addEventListener("visibilitychange", atualizar);
    window.addEventListener("focus", atualizar);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", atualizar);
      window.removeEventListener("focus", atualizar);
    };
  }, []);

  if (!visivel) return null;

  return (
    <aside aria-labelledby="titulo-evento-solidario" className="relative mb-7 overflow-hidden rounded-3xl border border-amber-300 bg-[#f2efe0] text-[#193b28] shadow-2xl">
      <div className="grid gap-5 px-5 py-6 sm:px-8 sm:py-8 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <div>
          <span className="inline-block rounded-full bg-[#193b28] px-4 py-2 text-xs font-black uppercase tracking-widest text-white sm:text-sm">{t("Evento solidário")}</span>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <p className="text-5xl font-black tracking-tight sm:text-6xl">{t("É hoje!")}</p>
            <p className="font-bold text-[#a13e2c]">{t("02 de janeiro • A partir do meio-dia")}</p>
          </div>
          <h2 id="titulo-evento-solidario" className="mt-3 text-2xl font-black leading-tight sm:text-4xl">{t("Gutto & Matheus ao vivo!")}</h2>
          <p className="mt-2 text-base font-semibold sm:text-lg">{t("Te esperamos no Parque Mundo Novo!")}</p>
        </div>
        <div className="rounded-2xl bg-[#193b28] p-5 text-white sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="max-w-[70%]">
              <p className="text-sm font-black uppercase tracking-wide text-amber-300">{t("Morador de Urubici")}</p>
              <p className="mt-1 text-sm leading-snug text-white/90">{t("Entrada no parque + show, com comprovante de residência.")}</p>
            </div>
            <p className="whitespace-nowrap text-4xl font-black tracking-tight sm:text-5xl">R$ 10</p>
          </div>
          <div className="my-4 border-t border-white/25" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-amber-300">{t("Turistas")}</p>
              <p className="mt-1 text-sm text-white/90">{t("Ingresso no valor normal")}</p>
            </div>
            <p className="whitespace-nowrap text-xl font-black sm:text-2xl">R$ 60 <span className="text-xs font-normal">{t("por pessoa")}</span></p>
          </div>
          <p className="mt-5 border-t border-white/25 pt-4 text-sm font-bold text-amber-300">{t("Arrecadação destinada a ONGs de animais de rua.")}</p>
        </div>
      </div>
    </aside>
  );
}
