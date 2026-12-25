import Link from "next/link";
import type { Metadata } from "next";
import { AVISO_NOVA_SUSPENSAO_ELEVADOR } from "@/lib/preco-elevador";

const descricaoVisita = "Roteiro em Urubici: Avencal, Corvo Branco, Papuã, Morro do Campestre, Morro da Igreja e Morro do Parapente. Inclua o Parque Mundo Novo na sua viagem.";

export const metadata: Metadata = {
    title: "O que fazer em Urubici: Avencal, Corvo Branco e atrações",
    description: descricaoVisita,
    alternates: { canonical: "/o-que-fazer-em-urubici" },
    openGraph: {
        title: "Pontos turísticos de Urubici e roteiro | Parque Mundo Novo",
        description: descricaoVisita,
        url: "/o-que-fazer-em-urubici",
        images: [{ url: "/fotos/cascata-avencal.png", alt: "Cascata do Avencal vista do Parque Mundo Novo, em Urubici" }],
    },
    keywords: [
        "O que fazer em Urubici",
        "Turismo em Urubici",
        "Parque em Urubici",
        "Cachoeiras em Urubici",
        "Camping em Urubici",
        "Elevador panorâmico Urubici",
        "Passeios em Urubici",
        "Serra do Corvo Branco Urubici",
        "Roteiro Urubici",
        "Cachoeira do Papuã",
        "Morro do Campestre",
        "Morro da Igreja e Pedra Furada",
        "Morro do Parapente",
        "Parque Mundo Novo",
    ],
};

const atracoes = [
    {
        titulo: "Cascata do Avencal e cachoeiras",
        texto: "Veja a Cascata do Avencal pelos mirantes do parque e conheça também a Cachoeira Mundo Novo.",
        icone: "🌊",
    },
    {
        titulo: "Elevador Panorâmico",
        texto: AVISO_NOVA_SUSPENSAO_ELEVADOR,
        icone: "🚡",
    },
    {
        titulo: "Camping",
        texto: "Área para quem deseja viver uma experiência completa junto à natureza.",
        icone: "🏕️",
    },
    {
        titulo: "Mirantes",
        texto: "Pontos perfeitos para fotos, contemplação e momentos especiais em família.",
        icone: "📸",
    },
    {
        titulo: "Área Kids",
        texto: "Espaço para as crianças aproveitarem o passeio com mais diversão.",
        icone: "👨‍👩‍👧",
    },
    {
        titulo: "Trilhas e natureza",
        texto: "Caminhadas, ar puro, paisagens naturais e experiências ao ar livre.",
        icone: "🥾",
    },
];

const fotos = [
    "/fotos/cascata-avencal.png",
    "/fotos/conheca/foto1.png",
    "/fotos/conheca/foto2.png",
    "/fotos/conheca/foto3.png",
    "/fotos/conheca/foto4.png",
    "/fotos/conheca/foto5.png",
    "/fotos/conheca/foto6.png",
];

const outrosPontosTuristicos = [
    {
        nome: "Eco Parque Cachoeira do Papuã",
        descricao: "Um atrativo de natureza com cachoeiras, passarelas e mirantes, incluindo opções de aventura. Para quem gosta de observar quedas d’água e fotografar paisagens, vale reservar outra parada nos mirantes da Cascata do Avencal, no Parque Mundo Novo.",
        href: "https://cachoeirapapua.com.br/",
        link: "Informações do Eco Parque Papuã",
    },
    {
        nome: "Morro do Campestre",
        descricao: "Conhecido pela abertura natural na rocha e pelas paisagens do vale de Urubici. Combine a experiência dos mirantes de altitude com uma visita às cachoeiras do Parque Mundo Novo em outro momento do roteiro.",
        href: "https://www.urubici.sc.gov.br/atracoes/morro-campestre",
        link: "Guia da Prefeitura sobre o Morro do Campestre",
    },
    {
        nome: "Morro da Igreja e Pedra Furada",
        descricao: "O mirante do Parque Nacional de São Joaquim permite contemplar a Pedra Furada, dependendo das condições de visibilidade. A visita tem agendamento obrigatório pelo ICMBio. Organize esse passeio conforme o horário reservado e dedique outro período à Cascata do Avencal.",
        href: "https://www.gov.br/icmbio/pt-br/assuntos/unidade-de-conservacao/unidades-de-biomas/mata-atlantica/lista-de-ucs/parna-de-sao-joaquim/agendamento",
        link: "Agendamento oficial do Morro da Igreja pelo ICMBio",
    },
    {
        nome: "Morro do Parapente",
        descricao: "Um dos pontos de contemplação das paisagens de Urubici, conhecido também pela prática de esportes aéreos. Consulte o funcionamento e as condições do vento para as atividades e programe uma visita às trilhas e cachoeiras do Parque Mundo Novo.",
        href: "https://www.urubici.sc.gov.br/noticia/751/urubici-sedia-etapa-de-circuito-catarinense-de-asa-delta",
        link: "Conheça o Morro do Parapente no portal da Prefeitura",
    },
    {
        nome: "Cascata Véu de Noiva",
        descricao: "Cachoeira localizada no caminho do Morro da Igreja. Para um roteiro voltado a quedas d’água, inclua também a Cascata do Avencal e a Cachoeira Mundo Novo.",
        href: "https://www.urubici.sc.gov.br/turismo/21/cascata-veu-de-noiva",
        link: "Informações sobre a Cascata Véu de Noiva",
    },
    {
        nome: "Cânion Espraiado",
        descricao: "Uma opção para explorar as paisagens de cânions da Serra Catarinense. Informe-se previamente sobre a autorização e as condições de acesso ao atrativo.",
        href: "https://www.urubici.sc.gov.br/turismo/16/canion-espraiado",
        link: "Informações sobre o Cânion Espraiado",
    },
];

const perguntas = [
    {
        pergunta: "O que fazer em Urubici além da Serra do Corvo Branco?",
        resposta: "Inclua o Parque Mundo Novo no roteiro para conhecer os mirantes da Cascata do Avencal, a Cachoeira Mundo Novo e as trilhas nas áreas liberadas. Também é possível programar uma diária de camping no parque.",
    },
    {
        pergunta: "É possível visitar a Serra do Corvo Branco e a Cascata do Avencal na mesma viagem?",
        resposta: "Sim. A Serra do Corvo Branco está na SC-370, entre Urubici e Grão-Pará; o Parque Mundo Novo fica na SC-110, km 34, em Urubici. São atrações distintas. Planeje os deslocamentos conforme o clima, as condições das estradas e o horário do parque, das 8h às 17h30.",
    },
    {
        pergunta: "O ingresso do Parque Mundo Novo inclui a Serra do Corvo Branco?",
        resposta: "Não. O ingresso é para as áreas de visitação do Parque Mundo Novo. A Serra do Corvo Branco e outros atrativos da região têm regras de acesso próprias.",
    },
    {
        pergunta: "Quais pontos turísticos incluir em um roteiro de Urubici?",
        resposta: "Além do Parque Mundo Novo e da Cascata do Avencal, considere a Serra do Corvo Branco, a Cachoeira do Papuã, o Morro do Campestre, o Morro da Igreja com a Pedra Furada e o Morro do Parapente. Distribua os passeios conforme seus dias disponíveis e confirme os horários e regras de cada local.",
    },
    {
        pergunta: "Os ingressos do Parque Mundo Novo dão acesso aos demais parques de Urubici?",
        resposta: "Não. Papuã, Morro do Campestre, Morro da Igreja, Morro do Parapente e outros atrativos são locais independentes. O ingresso do Parque Mundo Novo é exclusivo do próprio parque; consulte os responsáveis por cada passeio.",
    },
    {
        pergunta: "O Parque Mundo Novo fica em Urubici?",
        resposta:
            "Sim. O Parque Mundo Novo está localizado em Urubici, na Serra Catarinense.",
    },
    {
        pergunta: "O parque abre todos os dias?",
        resposta:
            "Sim. O funcionamento é todos os dias, das 08h às 17h30.",
    },
    {
        pergunta: "O Elevador Panorâmico está funcionando?",
        resposta: "As vendas do Elevador e do combo estão suspensas. O parque abre todos os dias das 8h às 17h30.",
    },
    {
        pergunta: "O Elevador Panorâmico está incluso no ingresso?",
        resposta:
            "Não. O Elevador Panorâmico é opcional e tem ingresso próprio. Consulte o aviso de funcionamento na página de ingressos antes da visita.",
    },
    {
        pergunta: "O camping inclui acesso ao parque?",
        resposta:
            "Sim. A diária do camping inclui acesso ao parque durante o período contratado.",
    },
    {
        pergunta: "Recebo o ingresso por e-mail?",
        resposta:
            "Sim. Após a confirmação do pagamento, o ingresso digital com QR Code é enviado por e-mail.",
    },
    {
        pergunta: "Aceita Pix?",
        resposta:
            "Sim. A compra online funciona com Pix e confirmação automática de pagamento.",
    },
];

const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: perguntas.map((item) => ({
        "@type": "Question",
        name: item.pergunta,
        acceptedAnswer: {
            "@type": "Answer",
            text: item.resposta,
        },
    })),
};

export default function OQueFazerEmUrubiciPage() {
    return (
        <main className="min-h-screen bg-[#06130d] text-white">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(faqSchema),
                }}
            />

            <section
                className="relative flex min-h-[88vh] items-center overflow-hidden bg-cover bg-center px-6 py-24"
                style={{
                    backgroundImage: "url('/fotos/fundo-geral.jpg')",
                }}
            >
                <div className="absolute inset-0 bg-black/55" />

                <div className="relative z-10 mx-auto max-w-6xl">
                    <p className="mb-4 text-sm font-bold uppercase tracking-[0.35em] text-emerald-300">
                        Turismo em Urubici
                    </p>

                    <h1 className="max-w-4xl text-4xl font-black leading-tight md:text-6xl">
                        O que fazer em Urubici? Conheça o Parque Mundo Novo
                    </h1>

                    <p className="mt-6 max-w-3xl text-lg leading-relaxed text-white/85 md:text-2xl">
                        Veja a Cascata do Avencal pelos mirantes do Parque Mundo Novo e
                        aproveite as trilhas e cachoeiras da Serra Catarinense. Se a Serra do Corvo Branco faz parte da sua viagem, inclua o parque no seu roteiro por Urubici.
                    </p>

                        <aside className="mt-6 max-w-2xl rounded-2xl border border-emerald-300/50 bg-[#0b1f14] p-4 text-white">
                            <p className="font-bold">Elevador Panorâmico — vendas suspensas</p>
                            <p className="mt-1 text-sm leading-relaxed text-white/85">
                                {AVISO_NOVA_SUSPENSAO_ELEVADOR}
                            </p>
                        </aside>

                    <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                        <Link
                            href="/ingressos/parque"
                            className="rounded-2xl bg-emerald-500 px-8 py-4 text-center text-lg font-black text-emerald-950 shadow-xl transition hover:bg-emerald-400"
                        >
                            Comprar ingresso do parque
                        </Link>

                        <Link
                            href="/conheca-o-parque"
                            className="rounded-2xl border border-white/30 bg-white/10 px-8 py-4 text-center text-lg font-bold backdrop-blur transition hover:bg-white/20"
                        >
                            Conheça o parque
                        </Link>
                    </div>
                </div>
            </section>

            <section className="px-6 py-20">
                <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2">
                    <div>
                        <p className="text-sm font-bold uppercase tracking-[0.3em] text-emerald-300">
                            Serra Catarinense
                        </p>

                        <h2 className="mt-4 text-3xl font-black md:text-5xl">
                            Urubici é um dos destinos mais procurados de Santa Catarina
                        </h2>
                    </div>

                    <div className="space-y-5 text-lg leading-relaxed text-white/75">
                        <p>
                            Urubici é conhecida por suas paisagens naturais, clima de serra,
                            cachoeiras, mirantes, trilhas, gastronomia e experiências ao ar
                            livre.
                        </p>

                        <p>
                            O Parque Mundo Novo fica na SC-110, km 34, em Urubici (SC).
                            Os mirantes da Cascata do Avencal fazem parte da visita ao
                            parque e não exigem ingresso do Elevador Panorâmico. O parque
                            abre todos os dias, das 8h às 17h30.
                        </p>
                    </div>
                </div>
            </section>

            <section id="roteiro-corvo-branco" className="bg-[#0b1f14] px-6 py-16 sm:py-20" aria-labelledby="titulo-roteiro">
                <div className="mx-auto max-w-6xl">
                    <p className="text-sm font-bold uppercase tracking-[0.3em] text-emerald-300">
                        Roteiro pela Serra Catarinense
                    </p>
                    <h2 id="titulo-roteiro" className="mt-4 max-w-4xl text-3xl font-black md:text-5xl">
                        Serra do Corvo Branco e Cascata do Avencal: o que conhecer em Urubici
                    </h2>
                    <p className="mt-5 max-w-3xl text-lg leading-relaxed text-white/75">
                        A Serra do Corvo Branco é conhecida pelos paredões de rocha que ladeiam a SC-370,
                        na ligação entre Urubici e Grão-Pará. Quem viaja para conhecer essa paisagem
                        pode reservar também um tempo para as cachoeiras e os mirantes do Parque Mundo Novo.
                    </p>
                    <div className="mt-8 grid gap-5 md:grid-cols-2">
                        <article className="rounded-[2rem] border border-white/10 bg-white/[0.08] p-6">
                            <h3 className="text-2xl font-black">Parada na Serra do Corvo Branco</h3>
                            <p className="mt-3 leading-relaxed text-white/75">
                                Planeje o percurso pela SC-370, consulte a previsão do tempo e as condições
                                da estrada antes de sair. Reserve tempo para contemplar a paisagem com segurança.
                            </p>
                            <a href="https://www.urubici.sc.gov.br/atracoes/serra-corvo-branco"
                                className="mt-4 inline-block font-semibold text-emerald-300 underline underline-offset-4">
                                Informações da Prefeitura de Urubici sobre a Serra do Corvo Branco
                            </a>
                        </article>
                        <article className="overflow-hidden rounded-[2rem] border border-emerald-300/25 bg-emerald-500/10">
                            <img src="/fotos/cascata-avencal.png"
                                alt="Cascata do Avencal vista do Parque Mundo Novo em Urubici"
                                loading="lazy" className="h-48 w-full object-cover" />
                            <div className="p-6">
                                <h3 className="text-2xl font-black">Parada no Parque Mundo Novo</h3>
                                <p className="mt-3 leading-relaxed text-white/75">
                                    Na SC-110, km 34, conheça a Cascata do Avencal pelos mirantes, a Cachoeira Mundo Novo
                                    e as trilhas liberadas. O parque está aberto das 8h às 17h30; os mirantes não
                                    dependem do Elevador Panorâmico.
                                </p>
                                <Link href="/ingressos/parque"
                                    className="mt-5 inline-block rounded-2xl bg-emerald-400 px-5 py-3 text-center font-black text-emerald-950 hover:bg-emerald-300">
                                    Ingressos para o Parque Mundo Novo
                                </Link>
                            </div>
                        </article>
                    </div>
                    <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6">
                        <h3 className="text-xl font-black">Como montar um roteiro de 1 ou 2 dias</h3>
                        <p className="mt-3 leading-relaxed text-white/75">
                            Se tiver um dia, escolha a ordem das duas paradas de acordo com o seu ponto de partida,
                            o tempo disponível e o horário de fechamento do parque. Com dois dias, vale reservar
                            um para a Serra do Corvo Branco e outro para aproveitar as cachoeiras e trilhas com calma.
                            A Serra e o Parque Mundo Novo são passeios separados.
                        </p>
                        <Link href="/ingressos/camping" className="mt-4 inline-block font-semibold text-emerald-300 underline underline-offset-4">
                            Veja também as opções de camping em Urubici
                        </Link>
                    </div>
                </div>
            </section>

            <section id="pontos-turisticos-urubici" className="px-6 py-16 sm:py-20" aria-labelledby="titulo-pontos">
                <div className="mx-auto max-w-6xl">
                    <p className="text-sm font-bold uppercase tracking-[0.3em] text-emerald-300">
                        Mais passeios na região
                    </p>
                    <h2 id="titulo-pontos" className="mt-4 text-3xl font-black md:text-5xl">
                        Principais pontos turísticos de Urubici para incluir no roteiro
                    </h2>
                    <p className="mt-5 max-w-3xl text-lg leading-relaxed text-white/75">
                        Além do Parque Mundo Novo e da Serra do Corvo Branco, a cidade reúne mirantes, parques,
                        cânions e cachoeiras. Veja opções para montar uma viagem de acordo com o seu tempo e estilo de passeio.
                    </p>
                    <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {outrosPontosTuristicos.map((ponto) => (
                            <article key={ponto.nome} className="flex flex-col rounded-[2rem] border border-white/10 bg-white/[0.08] p-6">
                                <h3 className="text-2xl font-black">{ponto.nome}</h3>
                                <p className="mt-3 flex-1 leading-relaxed text-white/75">{ponto.descricao}</p>
                                <a href={ponto.href}
                                    className="mt-4 inline-block font-semibold text-emerald-300 underline underline-offset-4">
                                    {ponto.link}
                                </a>
                            </article>
                        ))}
                    </div>
                    <div className="mt-8 rounded-[2rem] border border-emerald-300/25 bg-emerald-500/10 p-6 sm:p-8">
                        <h3 className="text-2xl font-black">Sugestão de roteiro de 3 dias em Urubici</h3>
                        <ol className="mt-4 list-decimal space-y-3 pl-5 text-white/80">
                            <li><strong>Natureza e cachoeiras:</strong> explore o Parque Mundo Novo, os mirantes do Avencal e, se houver tempo, programe a Cachoeira do Papuã.</li>
                            <li><strong>Paisagens de altitude:</strong> organize a visita ao Morro da Igreja conforme seu agendamento e considere a Cascata Véu de Noiva.</li>
                            <li><strong>Mirantes e serra:</strong> escolha a Serra do Corvo Branco, o Morro do Campestre ou o Morro do Parapente conforme o clima e os deslocamentos.</li>
                        </ol>
                        <p className="mt-4 text-sm leading-relaxed text-white/70">
                            Sugestão flexível, não é um pacote turístico. Cada atrativo tem administração, horários,
                            ingressos e regras próprias. Confirme as condições de acesso antes da viagem.
                        </p>
                        <Link href="/ingressos/parque" className="mt-5 inline-block rounded-2xl bg-emerald-400 px-6 py-3 text-center font-black text-emerald-950 hover:bg-emerald-300">
                            Garanta seu ingresso para o Parque Mundo Novo
                        </Link>
                    </div>
                </div>
            </section>

            <section className="bg-[#0b1f14] px-6 py-20">
                <div className="mx-auto max-w-6xl">
                    <div className="mb-12 text-center">
                        <p className="text-sm font-bold uppercase tracking-[0.3em] text-emerald-300">
                            Atrações
                        </p>

                        <h2 className="mt-4 text-3xl font-black md:text-5xl">
                            Experiências para aproveitar no Parque Mundo Novo
                        </h2>

                        <p className="mx-auto mt-5 max-w-3xl text-lg text-white/70">
                            O parque reúne natureza, lazer, aventura e estrutura para tornar
                            sua visita a Urubici ainda mais especial.
                        </p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {atracoes.map((item) => (
                            <div
                                key={item.titulo}
                                className="rounded-[2rem] border border-white/10 bg-white/[0.08] p-6 shadow-2xl backdrop-blur"
                            >
                                <div className="text-4xl">{item.icone}</div>

                                <h3 className="mt-5 text-2xl font-black">{item.titulo}</h3>

                                <p className="mt-3 leading-relaxed text-white/70">
                                    {item.texto}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="px-6 py-20">
                <div className="mx-auto max-w-6xl">
                    <div className="mb-10 text-center">
                        <p className="text-sm font-bold uppercase tracking-[0.3em] text-emerald-300">
                            Galeria
                        </p>

                        <h2 className="mt-4 text-3xl font-black md:text-5xl">
                            Momentos no Parque Mundo Novo
                        </h2>
                    </div>

                    <div className="grid gap-5 md:grid-cols-3">
                        {fotos.map((foto, index) => (
                            <div
                                key={foto}
                                className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/10 shadow-2xl"
                            >
                                <img
                                    src={foto}
                                    alt={index === 0 ? "Cascata do Avencal vista do Parque Mundo Novo, em Urubici" : `Foto do Parque Mundo Novo em Urubici ${index}`}
                                    className="h-72 w-full object-cover transition duration-500 hover:scale-105"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="bg-[#0b1f14] px-6 py-20">
                <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-3">
                    <div className="rounded-[2rem] border border-emerald-300/20 bg-emerald-500/10 p-6">
                        <h3 className="text-2xl font-black">Horário</h3>
                        <p className="mt-3 text-white/75">
                            Todos os dias, das 08h às 17h30.
                        </p>
                    </div>

                    <div className="rounded-[2rem] border border-emerald-300/20 bg-emerald-500/10 p-6">
                        <h3 className="text-2xl font-black">Localização</h3>
                        <p className="mt-3 text-white/75">SC-110 KM 34, Urubici - SC.</p>
                    </div>

                    <div className="rounded-[2rem] border border-emerald-300/20 bg-emerald-500/10 p-6">
                        <h3 className="text-2xl font-black">Ingressos</h3>
                        <p className="mt-3 text-white/75">
                            Compra online com Pix, confirmação automática e QR Code.
                        </p>
                    </div>
                </div>
            </section>

            <section className="px-6 py-20">
                <div className="mx-auto max-w-6xl">
                    <div className="mb-10 text-center">
                        <p className="text-sm font-bold uppercase tracking-[0.3em] text-emerald-300">
                            Dúvidas frequentes
                        </p>

                        <h2 className="mt-4 text-3xl font-black md:text-5xl">
                            Perguntas sobre a visita
                        </h2>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        {perguntas.map((item) => (
                            <div
                                key={item.pergunta}
                                className="rounded-[2rem] border border-white/10 bg-white/[0.08] p-6"
                            >
                                <h3 className="text-xl font-black">{item.pergunta}</h3>
                                <p className="mt-3 leading-relaxed text-white/70">
                                    {item.resposta}
                                </p>
                                {item.pergunta.startsWith("O Elevador") && (
                                    <Link href="/ingressos" className="mt-3 inline-block font-semibold text-emerald-300 underline">
                                        Conferir aviso de funcionamento
                                    </Link>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="px-6 pb-24">
                <div className="mx-auto max-w-5xl rounded-[2rem] border border-emerald-300/20 bg-emerald-500/10 p-8 text-center shadow-2xl">
                    <h2 className="text-3xl font-black md:text-5xl">
                        Planeje sua visita ao Parque Mundo Novo
                    </h2>

                    <p className="mx-auto mt-5 max-w-3xl text-lg text-white/75">
                        Garanta seu ingresso online e aproveite uma das experiências mais
                        completas de turismo em Urubici.
                    </p>

                    <Link
                        href="/ingressos/parque"
                        className="mt-8 inline-block rounded-2xl bg-emerald-400 px-10 py-4 text-lg font-black text-emerald-950 transition hover:bg-emerald-300"
                    >
                        Comprar ingresso agora
                    </Link>
                </div>
            </section>
        </main>
    );
}