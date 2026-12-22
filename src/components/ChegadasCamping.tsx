"use client";

import { useEffect, useState } from "react";
import { chegadasCamping, type PedidoCampingAviso } from "@/lib/chegadas-camping";
import { hojeNoParque } from "@/lib/preco-elevador";

type Props = { pedidos: PedidoCampingAviso[]; carregando: boolean; erro: boolean; dia: string };
const formatarDia = (dia: string) => dia.split("-").reverse().join("/");

export function AvisoCamping({ pedidos, carregando, erro, dia }: Props) {
    const reservas = chegadasCamping(pedidos, dia);
    const hoje = reservas.filter(r => r.dia === dia);
    const futuras = reservas.filter(r => r.dia > dia);
    function lista(grupos: typeof reservas) {
        return <ul className="mt-3 grid max-h-80 gap-2 overflow-y-auto sm:grid-cols-2">
            {grupos.map(r => <li key={r.id} className="rounded-xl border border-amber-200 bg-white p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold">{r.tipo === "Não informado" ? "Tipo de camping não informado" : r.tipo}</p>
                    <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-bold">{r.chegou ? "Já chegou" : "Reserva paga"}</span>
                </div>
                <p className="mt-1 text-sm">Entrada: <time dateTime={r.dia}>{formatarDia(r.dia)}</time> · {r.pessoas === null ? "Pessoas não informadas" : r.pessoas === 1 ? "1 pessoa" : r.pessoas + " pessoas"}</p>
                <p className="mt-1 text-xs">{r.noites === null ? "Diárias não informadas" : r.noites === 1 ? "1 diária" : r.noites + " diárias"}{r.codigo ? " · " + r.codigo : ""}</p>
                {r.avisoWhatsapp && <p className="mt-1 text-xs font-semibold text-red-700">{r.avisoWhatsapp}</p>}
            </li>)}
        </ul>;
    }
    return <section aria-labelledby="titulo-camping" className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950 sm:p-5 print:hidden">
        <h2 id="titulo-camping" className="text-lg font-black">🏕️ Chegadas do camping hoje</h2>
        <p className="text-xs font-bold">Entrada em {formatarDia(dia)}</p>
        {carregando ? <p role="status" className="mt-2 text-sm">Consultando reservas...</p> :
            erro ? <p role="status" className="mt-2 text-sm">Não foi possível conferir as reservas agora. Atualize o painel.</p> : <>
                <p role="status" className="mt-2 text-sm font-semibold">{hoje.length ? hoje.length + (hoje.length === 1 ? " reserva confirmada para hoje" : " reservas confirmadas para hoje") : "Nenhuma chegada de camping confirmada para hoje."}</p>
                {lista(hoje)}
                {futuras.length > 0 && <details className="mt-3">
                    <summary className="cursor-pointer font-semibold">Próximas reservas confirmadas ({futuras.length})</summary>
                    {lista(futuras)}
                </details>}
            </>}
    </section>;
}

export function ChegadasCampingDashboard(props: Omit<Props, "dia">) {
    const [dia, setDia] = useState(hojeNoParque);
    useEffect(() => {
        const atualizar = () => setDia(hojeNoParque());
        const timer = window.setInterval(atualizar, 15_000);
        window.addEventListener("focus", atualizar);
        document.addEventListener("visibilitychange", atualizar);
        return () => {
            window.clearInterval(timer);
            window.removeEventListener("focus", atualizar);
            document.removeEventListener("visibilitychange", atualizar);
        };
    }, []);
    return <AvisoCamping {...props} dia={dia} />;
}
