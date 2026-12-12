"use client";

import { useIdiomaIngresso } from "@/components/SeletorIdiomaIngresso";
import { vendasElevadorSuspensas } from "@/lib/preco-elevador";
export default function PromocaoElevador() {
  const { t } = useIdiomaIngresso();
  if (vendasElevadorSuspensas()) return null;
  return (
    <div role="note" className="my-6 rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 text-left text-emerald-950 shadow-xl">
      <p className="text-xs font-black uppercase tracking-widest text-amber-800">{t("Exclusiva do site")}</p>
      <h2 className="mt-2 text-2xl font-black">{t("Combo Elevador Panorâmico")}</h2>
      <p className="mt-2 font-semibold">{t("Individual: R$ 75. A cada 2 ingressos na mesma compra pelo site, R$ 30 de desconto. O par sai por R$ 120!")}</p>
      <p className="mt-2 text-sm">{t("3 ingressos: R$ 195 · 4: R$ 240 · 6: R$ 360. Desconto automático no Pix e no cartão.")}</p>
      <p className="mt-2 text-sm">{t("Válido somente para o elevador. A entrada do parque é vendida separadamente. Crianças até 10 anos completos continuam com gratuidade.")}</p>
    </div>
  );
}
