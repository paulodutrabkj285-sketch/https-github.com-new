import type { Metadata } from "next";
import { elevadorReaberto, janelaExcepcionalElevador, vendasElevadorSuspensas } from "@/lib/preco-elevador";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
    const descricaoIngressos = elevadorReaberto() ? "Elevador Panorâmico reaberto! Compre ingressos oficiais do Parque Mundo Novo e do combo Parque + Elevador. Descubra a Cascata do Avencal em Urubici." : vendasElevadorSuspensas()
        ? "Parque Mundo Novo aberto em Urubici, das 8h às 17h30. Visite a Cascata do Avencal, os mirantes e o camping. Elevador Panorâmico — vendas suspensas."
        : janelaExcepcionalElevador()
          ? "Elevador e combo Parque + Elevador somente para visita em 14/12 até 17h30. Parque e camping seguem abertos em Urubici, SC."
          : "Compre ingressos oficiais do Parque Mundo Novo em Urubici, SC. Parque e camping seguem abertos. Compre o Elevador para visitas até 13/12; manutenção a partir de 14/12.";

    return {
        title: {
            absolute: "Ingressos Parque Mundo Novo Urubici | Site Oficial",
        },

        description: descricaoIngressos,

        applicationName: "Parque Mundo Novo",

        alternates: {
            canonical: "/ingressos",
        },

        openGraph: {
            title: "Ingressos Parque Mundo Novo Urubici | Site Oficial",
            description: descricaoIngressos,
            url: "/ingressos",
            siteName: "Parque Mundo Novo",
            locale: "pt_BR",
            type: "website",
            images: [
                {
                    url: "/fotos/fundo-geral.jpg",
                    width: 1200,
                    height: 630,
                    alt: "Parque Mundo Novo em Urubici, Santa Catarina - ingressos oficiais",
                },
            ],
        },

        twitter: {
            card: "summary_large_image",
            title: "Ingressos Parque Mundo Novo Urubici | Site Oficial",
            description: descricaoIngressos,
            images: ["/fotos/fundo-geral.jpg"],
        },

        robots: {
            index: true,
            follow: true,
            googleBot: {
                index: true,
                follow: true,
                "max-video-preview": -1,
                "max-image-preview": "large",
                "max-snippet": -1,
            },
        },
    };
}

export default function IngressosLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return children;
}