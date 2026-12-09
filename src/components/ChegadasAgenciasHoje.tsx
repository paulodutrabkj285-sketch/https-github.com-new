"use client";

import Link from "next/link";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { chegadasAgenciasDoDia, type ReservaParaChegada } from "@/lib/chegadas-agencias";
import { db } from "@/lib/firebase";
import { hojeNoParque } from "@/lib/preco-elevador";

function useDiaNoParque() {
    const [dia, setDia] = useState(hojeNoParque);
    useEffect(() => {
        const atualizarDia = () => setDia(hojeNoParque());
        const timer = window.setInterval(atualizarDia, 15_000);
        window.addEventListener("focus", atualizarDia);
        document.addEventListener("visibilitychange", atualizarDia);
        return () => {
            window.clearInterval(timer);
            window.removeEventListener("focus", atualizarDia);
            document.removeEventListener("visibilitychange", atualizarDia);
        };
    }, []);
    return dia;
}

type Estado = {
    reservas: ReservaParaChegada[];
    carregando: boolean;
    erro: boolean;
};

export function AvisoChegadas({ dia, reservas, carregando, erro, linkDetalhes }: Estado & {
    dia: string;
    linkDetalhes?: boolean;
}) {
    const grupos = chegadasAgenciasDoDia(reservas, dia);
    const aChegar = grupos.filter((grupo) => !grupo.chegou).length;
    const titulo = "Chegadas de agências hoje";

    return (
        <section id="chegadas-agencias-hoje" aria-labelledby="titulo-chegadas-agencias"
            className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950 sm:p-5 print:hidden">
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                        Visitas em <time dateTime={dia}>{dia.split("-").reverse().join("/")}</time>
                    </p>
                    <h2 id="titulo-chegadas-agencias" className="mt-1 text-lg font-black">{titulo}</h2>
                </div>
                {linkDetalhes && (
                    <Link href="/admin/reservas-agencias#chegadas-agencias-hoje"
                        className="font-semibold text-emerald-900 underline decoration-emerald-400 underline-offset-4">
                        Agências e Reservas
                    </Link>
                )}
            </div>

            {carregando ? (
                <p role="status" className="mt-2 text-sm">Consultando as reservas de hoje...</p>
            ) : erro ? (
                <p role="status" className="mt-2 text-sm text-amber-900">Não foi possível conferir as reservas de hoje. Atualize o painel para tentar novamente.</p>
            ) : grupos.length === 0 ? (
                <p className="mt-2 text-sm">Nenhum grupo de agência com visita confirmada para hoje.</p>
            ) : (
                <>
                    <p role="status" className="mt-2 text-sm font-semibold">
                        {aChegar === 0 ? "Todos os grupos do dia já chegaram." :
                            aChegar === 1 ? "1 grupo a chegar" : aChegar + " grupos a chegar"}
                    </p>
                    <ul aria-label="Grupos com visita para hoje" className="mt-3 grid max-h-80 gap-2 overflow-y-auto sm:grid-cols-2">
                        {grupos.map((grupo) => (
                            <li key={grupo.id} className="min-w-0 rounded-xl border border-emerald-100 bg-white p-3">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <p className="min-w-0 break-words font-bold">{grupo.agencia}</p>
                                    <span className={grupo.chegou
                                        ? "rounded-full bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-900"
                                        : "rounded-full bg-amber-100 px-2 py-1 text-xs font-bold text-amber-950"}>
                                        {grupo.chegou ? "Já chegou" : "Aguardando chegada"}
                                    </span>
                                </div>
                                <p className="mt-1 break-words text-sm text-slate-700">
                                    {grupo.pessoas === null ? "Total de pessoas não informado" :
                                        grupo.pessoas === 1 ? "1 pessoa" : grupo.pessoas + " pessoas"}
                                    {grupo.horario ? " · Previsão: " + grupo.horario : ""}
                                    {grupo.codigo ? " · " + grupo.codigo : ""}
                                </p>
                                {!grupo.chegou && (
                                    <p className="mt-1 text-xs font-semibold text-slate-700">
                                        {grupo.pagaNaChegada ? "Pagamento na chegada" : "Compra confirmada"}
                                    </p>
                                )}
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
}

export function ChegadasAgenciasHoje(estado: Estado) {
    const dia = useDiaNoParque();
    return <AvisoChegadas dia={dia} {...estado} />;
}

export function ChegadasAgenciasHojeDashboard() {
    const dia = useDiaNoParque();
    const [consulta, setConsulta] = useState<(Estado & { dia: string }) | null>(null);

    useEffect(() => {
        const hoje = query(collection(db, "reservas_agencias"), where("dataVisita", "==", dia));
        return onSnapshot(hoje, { includeMetadataChanges: true }, (snapshot) => {
            setConsulta({
                dia,
                reservas: snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })),
                carregando: snapshot.metadata.fromCache,
                erro: false,
            });
        }, () => setConsulta({ dia, reservas: [], carregando: false, erro: true }));
    }, [dia]);

    const estado = consulta?.dia === dia
        ? consulta
        : { reservas: [], carregando: true, erro: false };
    return <AvisoChegadas {...estado} dia={dia} linkDetalhes />;
}
