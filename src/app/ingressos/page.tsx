"use client";
import { AVISO_MANUTENCAO_ELEVADOR } from "@/lib/preco-elevador";
import PromocaoElevador from "@/components/PromocaoElevador";



import { useEffect, useState } from "react";



import { useRouter } from "next/navigation";



export default function IngressosPage() {



  const router = useRouter();



  const [promocaoCriancasAtiva, setPromocaoCriancasAtiva] = useState(false);



  useEffect(() => {

    // Divulgação: de 08/10/2026 até 12/10/2026, no horário de Brasília.

    // O intervalo atualiza o banner sem precisar recarregar a página.

    const atualizarPromocao = () => {

      const dataBrasil = new Intl.DateTimeFormat("en-CA", {

        timeZone: "America/Sao_Paulo",

        year: "numeric", month: "2-digit", day: "2-digit",

      }).format(new Date());

      setPromocaoCriancasAtiva(

        dataBrasil >= "2026-10-08" && dataBrasil <= "2026-10-12"

      );

    };

    atualizarPromocao();

    const intervalo = setInterval(atualizarPromocao, 60_000);

    return () => clearInterval(intervalo);

  }, []);



  const [mostrarLocalizacao, setMostrarLocalizacao] = useState(false);



  // Estados para o Modal de Reenvio de Ingresso



  const [modalReenviarAberto, setModalReenviarAberto] = useState(false);



  const [pedidoId, setPedidoId] = useState("");



  const [carregandoReenvio, setCarregandoReenvio] = useState(false);



  const [mensagemReenvio, setMensagemReenvio] = useState<{



    tipo: "sucesso" | "erro";



    texto: string;



  } | null>(null);



  const linkMaps =



    "https://maps.google.com/maps?vet=10CAAQoqAOahcKEwiA3azy-YeVAxUAAAAAHQAAAAAQBg..i&pvq=CgwvZy8xcHYyZl9kaGIiFwoRcGFycXVlIG11bmRvIG5vdm8QAhgD&lqi=ChlwYXJxdWUgbXVuZG8gbm92byB1cnViaWNpY2mSAQpmYWlyZ3JvdW5k&fvr=1&cs=0&um=1&ie=UTF-8&fb=1&gl=br&sa=X&ftid=0x952046a2f62d7365:0x34bd4695f0794ad2";



  const avaliacaoGoogle =



    "⭐ 4,7/5 no Google • 11.557 avaliações";



  const confianca = [



    {



      icone: "🛡️",



      titulo: "Compra Segura",



      texto:



        "Pagamento protegido via Pix e confirmação automática no sistema.",



    },



    {



      icone: "⚡",



      titulo: "Confirmação Imediata",



      texto:



        "Após o pagamento, seu ingresso digital é gerado automaticamente.",



    },



    {



      icone: "🎟️",



      titulo: "QR Code Exclusivo",



      texto:



        "Entrada rápida e segura na portaria com validação individual.",



    },



    {



      icone: "🌄",



      titulo: "Aberto Todos os Dias",



      texto:



        "Funcionamento diário das 08h às 17h30.",



    },



  ];



  const atracoes = [



    {



      icone: "💧",



      titulo: "Cachoeira Mundo Novo",



      texto:



        "A principal do parque. Queda impressionante e paisagens únicas.",



      imagem: "/fotos/cachoeira-mundo-novo.png",



    },



    {



      icone: "💧",



      titulo: "Cascata do Avencal",



      texto:



        "Uma das paisagens mais conhecidas de Urubici, com queda imponente de aproximadamente 100 metros de altura.",



      imagem: "/fotos/cascata-avencal.png",



    },



    {



      icone: "🚠",



      titulo: "Elevador Panorâmico",



      texto:



        "O primeiro Elevador Panorâmico da América Latina com 100 metros de altura.",



      imagem: "/fotos/elevador-novo.png",



    },



    {



      icone: "🌤️",



      titulo: "Balanço do Infinito",



      texto:



        "Uma das atrações mais procuradas para fotos.",



      imagem: "/fotos/balanco-infinito.png",



    },



    {



      icone: "🪨",



      titulo: "Réplica da Pedra Furada",



      texto:



        "Réplica temática para visitação e fotos.",



      imagem: "/fotos/pedra-furada.png",



    },



    {



      icone: "🍽️",



      titulo: "Restaurante",



      texto:



        "Buffet variado com comida caseira e sabor da serra.",



      imagem: "/fotos/restaurante.png",



    },



    {



      icone: "⛺",



      titulo: "Camping",



      texto:



        "Estrutura completa para sua conexão com a natureza.",



      imagem: "/fotos/camping.png",



    },



    {



      icone: "🚐",



      titulo: "Camping para Motorhome",



      texto:



        "O camping aceita motorhomes com estrutura adequada.",



      imagem: "/fotos/motorhome.png",



    },



    {



      icone: "🐶",



      titulo: "Pet Friendly",



      texto:



        "Seu pet é bem-vindo. Consulte abaixo as regras para entrada e permanência com cães.",



      imagem: "/fotos/pet-friendly.png",



    },



    {



      icone: "🧒",



      titulo: "Área Kids",



      texto:



        "Espaço seguro e divertido para as crianças.",



      imagem: "/fotos/area-kids.png",



    },



  ];



  const ingressos = [



    {



      titulo: "Ingresso Parque",



      descricao:



        "Ingresso oficial para visitar o Parque Mundo Novo em Urubici, com acesso às áreas de visitação, trilhas, cachoeiras e mirantes. Crianças até 10 anos completos não pagam entrada.",



      preco: "R$ 60,00",



      imagem: "/fotos/ingresso-parque.png",



      rota: "/ingressos/parque",



      botao: "Comprar ingresso",



      selo: "Mais procurado",



      tipoSelo: "verde",



      parceiro: false,



    },



    {



      titulo: "Elevador Panorâmico",



      descricao:



        "O primeiro Elevador Panorâmico da América Latina com 100 metros de altura. Vista privilegiada da Cascata do Avencal. Ingresso vendido separadamente. Crianças até 10 anos completos não pagam.",



      preco: "Inteira R$ 75,00 | Meia R$ 37,50",



      imagem: "/fotos/elevador-novo.png",



      rota: "/ingressos/elevador",



      botao: "Comprar ingresso",



      selo: "⭐ Experiência única",



      tipoSelo: "dourado",



      parceiro: false,



    },



    {



      titulo: "Meia-entrada — Idosos e PcD",



      descricao:



        "R$ 30 para pessoas com 60 anos ou mais e pessoas com deficiência (PcD), mediante comprovação na portaria. Pessoas com TEA têm acesso gratuito ao Parque e ao Elevador Panorâmico.",



      preco: "R$ 30,00",



      imagem: "/fotos/idoso-cachoeira.png",



      rota: "/ingressos/idoso",



      botao: "Comprar ingresso",



      selo: "",



      tipoSelo: "",



      parceiro: false,



    },



    {



      titulo: "Camping",



      descricao:



        "1ª diária R$ 100 por pessoa. A partir da 2ª diária R$ 80. Crianças até 10 anos completos não pagam camping.",



      preco: "A partir de R$ 100,00",



      imagem: "/fotos/camping.png",



      rota: "/ingressos/camping",



      botao: "Comprar camping",



      selo: "",



      tipoSelo: "",



      parceiro: false,



    },



    /* ======================================
 
       ÁREA DE AGÊNCIAS E GUIAS
 
    ====================================== */



    {



      titulo: "Agências e Guias",



      descricao:



        "Área exclusiva para agências, guias e operadoras turísticas parceiras do Parque Mundo Novo.",



      preco: "Área de parceiros",



      imagem: "/fotos/fundo-geral.jpg",



      rota: "/parceiros/acesso",



      botao: "Acessar área",



      selo: "Parceiros",



      tipoSelo: "verde",



      parceiro: true,



    },



  ];



  const informacoes = [



    "Funcionamento todos os dias, das 08h às 17h30.",



    "Parque: validade de 6 meses. Novos ingressos do Elevador: validade de 12 meses a partir da compra.",



    "O ingresso pode ser apresentado impresso ou pelo celular.",



    "Crianças até 10 anos completos não pagam entrada no parque, camping ou Elevador Panorâmico.",

    "O Elevador Panorâmico possui ingresso próprio e é vendido separadamente.",



    "Meia-entrada para idosos (60+) e PcD exige comprovação na portaria. Pessoas com TEA têm acesso gratuito ao Parque e ao Elevador Panorâmico mediante comprovação.",



    "Camping possui ingresso próprio e voucher de check-in.",



  ];



  const planejamento = [



    {



      icone: "🕒",



      titulo: "Horário de Funcionamento",



      texto:



        "O Parque Mundo Novo está aberto todos os dias, das 08h00 às 17h30. Recomendamos chegar com antecedência para aproveitar melhor sua visita.",



    },



    {



      icone: "🎫",



      titulo: "Como funciona seu ingresso",



      texto:



        "Após a confirmação do pagamento, você recebe seu ingresso digital por e-mail. Basta apresentar o QR Code impresso ou pelo celular na entrada.",



    },



    {
      icone: "👧",
      titulo: "Gratuidade para crianças",
      texto:
        "Crianças até 10 anos completos não pagam entrada no parque, camping nem Elevador Panorâmico. A partir de 11 anos, são cobrados os valores normais.",
    },

    {
      icone: "🏕️",



      titulo: "Camping",



      texto:



        "A 1ª diária custa R$ 100,00 por pessoa. A partir da 2ª diária, o valor passa para R$ 80,00 por pessoa/noite. Crianças até 10 anos completos não pagam. Após a compra, será emitido um voucher de check-in com data, dados da reserva e QR Code.",



    },



    {



      icone: "🚗",



      titulo: "Estacionamento próprio",



      texto:



        "O parque possui estacionamento próprio. Recomendamos manter o veículo trancado, conferir portas e vidros e não deixar objetos de valor aparentes. O Parque Mundo Novo não se responsabiliza por objetos esquecidos, perdidos, furtados ou danificados no interior dos veículos ou nas áreas de estacionamento.",



    },



    {



      icone: "🎢",



      titulo: "Atividades da Natural Extremo",



      texto:



        "Tirolesa, tirolesa infantil, Salto do Pêndulo e Skybike são atividades operadas pela Natural Extremo, com condições próprias de contratação. Algumas modalidades podem incluir o acesso ao Parque Mundo Novo. Antes de comprar o ingresso do parque separadamente, confirme com a Natural Extremo as condições da atividade escolhida.",



    },



    {



      icone: "🌧️",



      titulo: "Condições climáticas",



      texto:



        "Por segurança, atividades de aventura podem ser suspensas em caso de chuva, vento forte, neblina intensa ou outras condições climáticas adversas. Consulte diretamente o operador responsável sobre funcionamento, disponibilidade e condições da atividade.",



    },



    {



      icone: "🍽️",



      titulo: "Estrutura disponível",



      texto:



        "Dentro do parque você encontra restaurante, bistrô, Café El Torrador, camping, área para motorhome, área kids, mirantes, cachoeiras, elevador panorâmico, estacionamento e espaço pet friendly.",



    },



    {



      icone: "📞",



      titulo: "Atendimento",



      texto:



        "Para dúvidas sobre ingressos, fale pelo WhatsApp (48) 9338-18975 ou pelo e-mail ingressosparquemundonovo@gmail.com.",



    },



  ];



  const perguntas = [



    {



      pergunta: "Onde comprar ingresso para o Parque Mundo Novo em Urubici?",



      resposta:



        "Você pode comprar o ingresso oficial diretamente neste site. Após a confirmação do pagamento, o ingresso digital com QR Code é enviado por e-mail.",



    },



    {



      pergunta: "Quanto custa o ingresso do Parque Mundo Novo?",



      resposta:



        "O ingresso de entrada do Parque Mundo Novo custa R$ 60,00. O Elevador Panorâmico possui ingresso próprio, vendido separadamente.",



    },



    {



      pergunta: "Onde fica o Parque Mundo Novo?",



      resposta:



        "O Parque Mundo Novo fica na SC-110, KM 34, em Urubici, Santa Catarina, na Serra Catarinense.",



    },



    {



      pergunta: "Quanto tempo vale o ingresso?",



      resposta:



        "O Parque mantém validade de 6 meses. Os novos ingressos do Elevador têm validade de 12 meses da compra e podem ser utilizados quando a atração estiver em funcionamento. Ingressos anteriores mantêm as condições contratadas.",



    },



    {



      pergunta: "Como recebo meu ingresso?",



      resposta:



        "Após a confirmação do pagamento, você recebe seu ingresso digital por e-mail, com QR Code para apresentar na entrada.",



    },



    {



      pergunta: "O Elevador Panorâmico está incluso?",



      resposta:



        "Não. O Elevador Panorâmico possui ingresso próprio e é vendido separadamente do ingresso de entrada do parque.",



    },



    {



      pergunta: "O que torna o Elevador Panorâmico especial?",



      resposta:



        "Ele é o primeiro Elevador Panorâmico da América Latina com 100 metros de altura e proporciona uma vista privilegiada da Cascata do Avencal e da paisagem da Serra Catarinense de um ponto de vista inesquecível.",



    },



    {



      pergunta: "Camping está incluso?",



      resposta:



        "Não. O camping possui ingresso próprio. A 1ª diária custa R$ 100,00 por pessoa e a partir da 2ª diária R$ 80,00 por pessoa/noite.",



    },



    {
      pergunta: "Crianças até 10 anos pagam ingresso no Parque Mundo Novo?",
      resposta:
        "Não. Crianças até 10 anos completos têm entrada gratuita no Parque Mundo Novo, no camping e no Elevador Panorâmico. A partir de 11 anos, aplicam-se os valores normais.",
    },

    {
      pergunta: "Crianças pagam camping?",



      resposta:



        "Crianças até 10 anos completos não pagam, desde que acompanhadas por responsável.",



    },



    {



      pergunta: "Como funciona a meia entrada?",



      resposta:



        "Idosos com 60 anos ou mais e pessoas com deficiência (PcD) podem comprar a meia-entrada de R$ 30. Apresente na portaria documento de identificação e comprovação do benefício de cada visitante. Pessoas com TEA têm acesso gratuito ao Parque e ao Elevador Panorâmico, mediante comprovação.",



    },



    {



      pergunta: "Pessoas com TEA pagam entrada no Parque ou no Elevador?",
      resposta: "Não. Pessoas com TEA têm acesso gratuito ao Parque e ao Elevador Panorâmico mediante apresentação da CIPTEA, laudo médico ou outro comprovante oficial adequado na portaria. Não precisam comprar ingresso ou combo para si. A gratuidade do Elevador depende de estar em funcionamento. Consulte a equipe sobre acompanhantes e demais atrações, respeitados os direitos aplicáveis.",
    },
    {
      pergunta: "Posso cancelar a compra?",



      resposta:



        "Sim. Você pode solicitar o cancelamento em até 7 dias corridos após o pagamento, desde que o ingresso ainda não tenha sido utilizado.",



    },



    {



      pergunta: "Como solicito o cancelamento?",



      resposta:



        "Entre em contato pelo WhatsApp do parque, (48) 9338-18975, informando o número do pedido. O reembolso é feito pelo mesmo meio de pagamento e pode levar alguns dias úteis.",



    },



    {



      pergunta: "Posso apresentar pelo celular?",



      resposta:



        "Sim. Você pode apresentar o QR Code diretamente pelo celular na entrada do parque.",



    },



    {



      pergunta: "Vou fazer Tirolesa, Salto do Pêndulo ou Skybike. Preciso comprar ingresso do parque?",



      resposta:



        "Algumas experiências operadas pela Natural Extremo podem incluir o acesso ao Parque Mundo Novo. Antes de comprar o ingresso do parque separadamente, confirme diretamente com a Natural Extremo as condições da atividade escolhida.",



    },



    {



      pergunta: "As atividades da Natural Extremo são vendidas pelo site do Parque Mundo Novo?",



      resposta:



        "Não. Tirolesa, tirolesa infantil, Salto do Pêndulo e Skybike são operados pela Natural Extremo, com contratação e condições próprias. Consulte a Natural Extremo para confirmar valores, disponibilidade e se a modalidade escolhida inclui o acesso ao Parque Mundo Novo.",



    },



    {



      pergunta: "Posso levar meu pet ao parque?",



      resposta:



        "Sim. O Parque Mundo Novo é Pet Friendly. Todos os cães devem permanecer em guia curta e sob controle do tutor. Para pit bull e raças derivadas, são exigidos guia com enforcador, focinheira adequada ao porte e condução por pessoa maior de 18 anos.",



    },



  ];



  /* ==========================================
 
     REENVIO DE INGRESSO
 
  ========================================== */



  async function lidarComReenvio(



    e: React.FormEvent



  ) {



    e.preventDefault();



    setCarregandoReenvio(true);



    setMensagemReenvio(null);



    if (!pedidoId.trim()) {



      setMensagemReenvio({



        tipo: "erro",



        texto:



          "Por favor, informe o ID do pedido.",



      });



      setCarregandoReenvio(false);



      return;



    }



    try {



      const resposta = await fetch(



        `/api/ingresso/${pedidoId}`,



        {



          method: "POST",



          headers: {



            "Content-Type":



              "application/json",



          },



          body: JSON.stringify({



            pedidoId,



          }),



        }



      );



      const dados =



        await resposta.json();



      if (



        resposta.ok &&



        dados.ok



      ) {



        setMensagemReenvio({



          tipo: "sucesso",



          texto:



            "Sucesso! O ingresso foi reenviado para o e-mail cadastrado.",



        });



        setPedidoId("");



      } else {



        setMensagemReenvio({



          tipo: "erro",



          texto:



            dados.error ||



            "Ocorreu um erro ao reenviar. Confirme o ID do pedido.",



        });



      }



    } catch (err) {



      console.error(



        "Erro no reenvio:",



        err



      );



      setMensagemReenvio({



        tipo: "erro",



        texto:



          "Erro de conexão. Verifique sua internet e tente novamente.",



      });



    } finally {



      setCarregandoReenvio(false);



    }



  }



  const dadosEstruturados = {



    "@context": "https://schema.org",



    "@graph": [



      {



        "@type": "TouristAttraction",



        "@id":



          "https://www.parquemundonovooficial.com.br/ingressos#parque-mundo-novo",



        name: "Parque Mundo Novo",



        url: "https://www.parquemundonovooficial.com.br/ingressos",



        description:



          "Site oficial de ingressos do Parque Mundo Novo em Urubici, Santa Catarina, com cachoeiras, mirantes, camping e atrações.",



        address: {



          "@type": "PostalAddress",



          streetAddress: "SC-110 KM 34",



          addressLocality: "Urubici",



          addressRegion: "SC",



          addressCountry: "BR",



        },



        openingHoursSpecification: [



          {



            "@type": "OpeningHoursSpecification",



            dayOfWeek: [



              "Monday",



              "Tuesday",



              "Wednesday",



              "Thursday",



              "Friday",



              "Saturday",



              "Sunday",



            ],



            opens: "08:00",



            closes: "17:30",



          },



        ],



      },



      {



        "@type": "FAQPage",



        mainEntity: perguntas.map((item) => ({



          "@type": "Question",



          name: item.pergunta,



          acceptedAnswer: {



            "@type": "Answer",



            text: item.resposta,



          },



        })),



      },



    ],



  };



  return (



    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#06150f] via-[#0b2418] to-[#f3f7ef] text-white">



      <script



        type="application/ld+json"



        dangerouslySetInnerHTML={{



          __html: JSON.stringify(dadosEstruturados),



        }}



      />



      {/* ======================================
 
          HERO
 
      ====================================== */}



      {promocaoCriancasAtiva && (
        <section aria-label="Promoção Dia das Crianças de 9 a 12 de outubro de 2026" className="relative bg-emerald-950">
          <a
            href="/ingressos/parque"
            aria-label="Dia das Crianças: crianças até 13 anos não pagam entrada no parque de 9 a 12 de outubro; no Elevador Panorâmico, a gratuidade exige adulto pagante. Comprar ingresso dos adultos."
            className="block focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-400"
          >
            <img
              src="/promocoes/dia-das-criancas-2026.png"
              alt="Dia das Crianças no Parque Mundo Novo: de 9 a 12 de outubro de 2026, crianças até 13 anos completos não pagam entrada no parque. No Elevador Panorâmico, crianças até 13 anos também não pagam quando acompanhadas de adulto pagante. Garanta seus ingressos."
              className="block h-auto w-full"
            />
          </a>
        </section>
      )}



      <section aria-labelledby="titulo-ingressos" className="relative overflow-hidden bg-gradient-to-br from-[#06150f] via-[#0b3022] to-[#0b2619] px-4 py-6 sm:px-6 lg:py-8">
        <div className="relative mx-auto max-w-7xl">
          <header className="flex items-center justify-between">



            <div className="flex items-center gap-3">



              <img



                src="/logo-final.png"



                alt="Parque Mundo Novo em Urubici - site oficial de ingressos"



                className="h-16 w-16 rounded-2xl bg-white/90 object-contain p-2 shadow-2xl"



              />



              <div>



                <p className="text-xs font-black uppercase tracking-[0.3em] text-emerald-200">



                  Site Oficial



                </p>



                <p className="text-lg font-black">



                  Parque Mundo Novo



                </p>



              </div>



            </div>



            <a



              href={linkMaps}



              target="_blank"



              rel="noopener noreferrer"



              className="hidden rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold backdrop-blur-md transition hover:bg-white/20 md:inline-block"



            >



              Como chegar



            </a>



          </header>

          {/* Opções de compra logo após o cabeçalho, antes da divulgação do combo. */}
          <section id="comprar-ingressos" aria-labelledby="titulo-opcoes-ingressos" className="scroll-mt-4 py-6 sm:py-8">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-emerald-300">Ingressos online</p>
                <h2 id="titulo-opcoes-ingressos" className="mt-1 text-2xl font-black text-white sm:text-3xl">Escolha seu ingresso</h2>
              </div>
              <a href="#inclusao-acessibilidade" className="text-sm font-semibold text-emerald-200 underline underline-offset-4 focus-visible:outline focus-visible:outline-2">Meia-entrada, gratuidades e acessibilidade</a>
            </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">



            {ingressos.map(



              (item) => (



                <div



                  key={item.titulo}



                  className={`group relative min-h-[440px] overflow-hidden rounded-3xl border shadow-2xl ${item.tipoSelo ===



                    "verde"



                    ? "border-emerald-300/60"



                    : item.tipoSelo ===



                      "dourado"



                      ? "border-yellow-300/70"



                      : "border-white/20"



                    }`}



                >



                  <img



                    src={item.imagem}



                    alt={`${item.titulo} no Parque Mundo Novo em Urubici`}



                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"



                  />



                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/65 to-black/10" />



                  {item.selo && (



                    <div



                      className={`absolute left-4 top-4 z-10 rounded-full px-3 py-1 text-xs font-black uppercase tracking-[0.15em] shadow-lg ${item.tipoSelo ===



                        "dourado"



                        ? "bg-yellow-400 text-yellow-950"



                        : "bg-emerald-400 text-emerald-950"



                        }`}



                    >



                      {item.selo}



                    </div>



                  )}



                  <div className="relative z-10 flex h-full min-h-[440px] flex-col justify-end px-6 pb-6 pt-16">



                    <h2 className="text-2xl font-black leading-tight drop-shadow-lg">



                      {item.titulo}



                    </h2>



                    <p className="mt-4 text-sm leading-relaxed text-white/90">



                      {item.descricao}



                    </p>



                    <p className="mt-6 text-2xl font-black">



                      {item.preco}



                    </p>



                    {/* ==================================
 
                        BOTÕES NORMAIS / PARCEIROS
 
                    ================================== */}



                    {item.parceiro ? (



                      <div className="mt-6 space-y-3">



                        <button



                          type="button"



                          onClick={() =>



                            router.push(



                              "/parceiros/acesso"



                            )



                          }



                          className="w-full rounded-xl bg-emerald-400 px-4 py-4 font-black text-emerald-950 shadow-lg transition hover:-translate-y-1 hover:bg-emerald-300"



                        >



                          🔐 Já sou parceiro



                        </button>



                        <button



                          type="button"



                          onClick={() =>



                            router.push(



                              "/parceiros/cadastro"



                            )



                          }



                          className="w-full rounded-xl border border-white/30 bg-white/10 px-4 py-3 font-bold text-white shadow-lg backdrop-blur-sm transition hover:-translate-y-1 hover:bg-white/20"



                        >



                          📝 Quero me cadastrar



                        </button>



                      </div>



                    ) : (



                      <a



                        href={item.rota}



                        className="mt-6 inline-block rounded-xl px-5 py-4 text-center font-black shadow-lg transition hover:-translate-y-1 hover:bg-emerald-400"



                      >



                        {item.botao}



                      </a>



                    )}



                  </div>



                </div>



              )



            )}



          </div>
            <p className="mt-4 text-sm leading-relaxed text-emerald-100">Elevador: manutenção prevista a partir de 19/12/2026, sujeita à chegada dos materiais. Confira as condições antes de comprar.</p>
          </section>





          <div className="grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-2 lg:gap-12 lg:py-16">
            <div className="min-w-0">
              <span className="inline-flex rounded-full border border-amber-300/40 bg-amber-300/10 px-4 py-2 text-xs font-black uppercase tracking-wider text-amber-200 sm:text-sm">Combo especial Parque + Elevador</span>
              <h1 id="titulo-ingressos" className="mt-6 text-4xl font-black leading-tight tracking-tight sm:text-5xl xl:text-6xl">Duas experiências.<br /><span className="text-emerald-300">Um dia inesquecível.</span></h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-emerald-50/85 sm:text-lg">Explore o Parque Mundo Novo e viva a vista do Elevador Panorâmico sobre a Cascata do Avencal, em Urubici.</p>
<div role="status" className="mt-5 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-amber-950 shadow-sm sm:p-5">
            <p className="text-base font-black">⚠️ Aviso importante — Elevador Panorâmico</p>
            <p className="mt-2 text-sm leading-relaxed">{AVISO_MANUTENCAO_ELEVADOR}</p>
            <p className="mt-2 text-sm font-bold">O Parque Mundo Novo permanece aberto normalmente.</p>
          </div>
              <div className="mt-7 border-l-2 border-amber-300 pl-5">
                <p className="text-sm font-semibold text-emerald-100">1 ingresso Parque + 1 ingresso Elevador</p>
                <p className="mt-1 text-5xl font-black tracking-tight text-white sm:text-6xl"><span className="mr-2 text-2xl text-amber-200">R$</span>120,00</p>
                <p className="mt-2 font-bold text-amber-200">R$ 60,00 cada acesso no combo</p>
              </div>
              <div className="mt-7 flex flex-col gap-3 xl:flex-row">
                <a href="/api/ingressos/combo" className="inline-flex min-h-14 items-center justify-center rounded-2xl bg-amber-300 px-6 py-4 text-center font-black text-emerald-950 shadow-xl transition hover:-translate-y-1 hover:bg-amber-200 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-amber-200">Comprar combo agora <span aria-hidden="true" className="ml-3">→</span></a>
                <a href="/ingressos/parque" className="inline-flex min-h-14 items-center justify-center rounded-2xl border border-emerald-200/40 bg-white/5 px-6 py-4 text-center font-bold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-emerald-300">Comprar somente Parque</a>
              </div>
              <p className="mt-5 text-sm font-semibold leading-relaxed text-emerald-200">Crianças até 10 anos completos não pagam no Parque e no Elevador Panorâmico.</p>
              <p className="mt-4 text-xs font-semibold text-white/65">{avaliacaoGoogle}</p>
            </div>
            <div className="relative min-w-0 overflow-hidden rounded-[2rem] border border-white/20 bg-emerald-950 shadow-2xl">
              <video autoPlay muted loop playsInline preload="metadata" poster="/fotos/elevador-novo.png" aria-label="Conheça o Elevador Panorâmico do Parque Mundo Novo" className="aspect-[4/5] max-h-[620px] w-full object-cover sm:aspect-[4/3] lg:aspect-[4/5]">
                <source src="/videos/elevador-home.mp4" type="video/mp4" />
                Seu navegador não suporta a reprodução de vídeo.
              </video>
              <div className="pointer-events-none absolute inset-x-4 bottom-16 rounded-2xl border border-white/20 bg-emerald-950/75 p-4 backdrop-blur-md sm:inset-x-6 sm:p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-200">Serra Catarinense</p>
                <p className="mt-1 text-xl font-black sm:text-2xl">Elevador Panorâmico</p>
                <p className="mt-1 text-sm text-white/85">Uma nova vista da Cascata do Avencal.</p>
              </div>
            </div>
          </div>
          <nav aria-label="Informações para sua visita" className="grid grid-cols-1 gap-3 border-t border-white/10 py-6 sm:grid-cols-2 lg:grid-cols-4">
                <a



                  href="/conheca-o-parque"



                  className="flex min-h-14 min-w-0 items-center justify-center rounded-full border border-white/30 bg-white/10 px-4 py-4 text-center font-black backdrop-blur-md transition hover:bg-white/20"



                >



                  Conheça o Parque



                </a>



                <a



                  href="#planeje-sua-visita"



                  className="flex min-h-14 min-w-0 items-center justify-center rounded-full border border-white/30 bg-white/10 px-4 py-4 text-center font-black backdrop-blur-md transition hover:bg-white/20"



                >



                  Planeje sua Visita



                </a>



                <button



                  type="button"



                  onClick={() =>



                    setMostrarLocalizacao(



                      (valor) =>



                        !valor



                    )



                  }



                  className="flex min-h-14 min-w-0 items-center justify-center rounded-full border border-white/30 bg-white/10 px-4 py-4 text-center font-black backdrop-blur-md transition hover:bg-white/20"



                >



                  📍{" "}



                  {mostrarLocalizacao



                    ? "Ocultar localização"



                    : "Como chegar"}



                </button>



                <button



                  type="button"



                  onClick={() =>



                    setModalReenviarAberto(



                      true



                    )



                  }



                  className="flex min-h-14 min-w-0 items-center justify-center rounded-full bg-yellow-500 px-4 py-4 text-center font-black text-yellow-950 shadow-2xl transition hover:bg-yellow-400"



                >



                  🔍 Reenviar Ingresso



                </button>



                        </nav>
              {mostrarLocalizacao && (



                <div className="mt-6 max-w-xl rounded-3xl border border-white/20 bg-black/35 p-5 shadow-2xl backdrop-blur-md">



                  <p className="font-black">



                    Parque Mundo Novo



                  </p>



                  <p className="mt-1 text-sm text-white/85">



                    SC-110 KM 34 -



                    Urubici/SC



                  </p>



                  <p className="mt-2 text-sm text-white/85">



                    Clique no botão



                    abaixo para abrir a



                    rota no Google Maps.



                  </p>



                  <a



                    href={linkMaps}



                    target="_blank"



                    rel="noopener noreferrer"



                    className="mt-4 inline-block rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white shadow-lg transition hover:bg-emerald-500"



                  >



                    📍 Abrir no Google



                    Maps



                  </a>



                </div>



              )}



        </div>
      </section>



      {/* ======================================
 
          MODAL REENVIAR
 
      ====================================== */}



      {modalReenviarAberto && (



        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">



          <div className="w-full max-w-md rounded-3xl border border-emerald-500/30 bg-emerald-950 p-6 text-white shadow-2xl">



            <div className="flex items-center justify-between border-b border-white/10 pb-4">



              <h3 className="text-xl font-black">



                Reenviar meu Ingresso



              </h3>



              <button



                type="button"



                onClick={() => {



                  setModalReenviarAberto(



                    false



                  );



                  setMensagemReenvio(



                    null



                  );



                  setPedidoId("");



                }}



                className="rounded-lg bg-white/10 p-2 text-sm font-bold hover:bg-white/20"



              >



                ✕



              </button>



            </div>



            <form



              onSubmit={lidarComReenvio}



              className="mt-6 space-y-4"



            >



              <div>



                <label



                  htmlFor="pedidoId"



                  className="block text-sm font-bold text-emerald-200"



                >



                  Código ou ID do Pedido



                </label>



                <input



                  type="text"



                  id="pedidoId"



                  value={pedidoId}



                  onChange={(e) =>



                    setPedidoId(



                      e.target.value



                    )



                  }



                  placeholder="Ex: 67394abc..."



                  className="mt-2 w-full rounded-xl border border-white/20 bg-white/10 p-4 font-semibold text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-400"



                />



              </div>



              {mensagemReenvio && (



                <div



                  className={`rounded-xl border p-4 text-sm font-bold ${mensagemReenvio.tipo ===



                    "sucesso"



                    ? "border-emerald-500 bg-emerald-500/25 text-emerald-200"



                    : "border-red-500 bg-red-500/25 text-red-200"



                    }`}



                >



                  {mensagemReenvio.texto}



                </div>



              )}



              <div className="flex gap-3 pt-2">



                <button



                  type="button"



                  onClick={() => {



                    setModalReenviarAberto(



                      false



                    );



                    setMensagemReenvio(



                      null



                    );



                    setPedidoId("");



                  }}



                  className="w-1/2 rounded-xl bg-white/10 py-4 font-bold transition hover:bg-white/15"



                >



                  Cancelar



                </button>



                <button



                  type="submit"



                  disabled={



                    carregandoReenvio



                  }



                  className="w-1/2 rounded-xl bg-emerald-500 py-4 font-black text-emerald-950 shadow-lg transition hover:bg-emerald-400 disabled:opacity-55"



                >



                  {carregandoReenvio



                    ? "Enviando..."



                    : "Enviar por E-mail"}



                </button>



              </div>



            </form>



          </div>



        </div>



      )}



      {/* ======================================
 
          CONFIANÇA
 
      ====================================== */}



      <section className="px-4 pt-8 sm:pt-10">



        <div className="mx-auto grid max-w-7xl gap-4 rounded-[2rem] border border-emerald-300/20 bg-emerald-950/75 p-4 shadow-2xl backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-4">



          {confianca.map(



            (item) => (



              <div



                key={item.titulo}



                className="rounded-[1.5rem] border border-white/10 bg-white/[0.07] p-5 shadow-xl transition hover:-translate-y-1 hover:bg-white/[0.12]"



              >



                <div className="text-4xl">



                  {item.icone}



                </div>



                <h3 className="mt-4 text-lg font-black">



                  {item.titulo}



                </h3>



                <p className="mt-2 text-sm leading-relaxed text-emerald-50/80">



                  {item.texto}



                </p>



              </div>



            )



          )}



        </div>



      </section>



      {/* ======================================
 
          SEO / INGRESSOS PARQUE MUNDO NOVO
 
      ====================================== */}



      <section className="px-4 pb-10 pt-20 md:pt-24">



        <div className="mx-auto max-w-7xl rounded-[2rem] border border-emerald-300/20 bg-white/[0.06] p-6 shadow-2xl md:p-8">



          <p className="text-sm font-black uppercase tracking-[0.3em] text-emerald-300">



            Visite Urubici



          </p>



          <div className="mt-4 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">



            <div>



              <h2 className="text-3xl font-black leading-tight text-white md:text-4xl">



                Ingressos para o Parque Mundo Novo e Cascata do Avencal



              </h2>



              <p className="mt-5 text-base leading-relaxed text-emerald-50/80 md:text-lg">



                Planeje sua visita ao Parque Mundo Novo, em Urubici/SC, e compre



                seu ingresso pelo site oficial. O parque reúne cachoeiras,



                mirantes, trilhas, camping, estrutura para famílias e paisagens



                da Serra Catarinense.



              </p>



              <p className="mt-4 text-base leading-relaxed text-emerald-50/80 md:text-lg">



                A Cascata do Avencal é um dos destaques da visita. Para quem



                deseja uma experiência diferente, o Elevador Panorâmico possui



                ingresso próprio e oferece uma vista privilegiada da paisagem.



              </p>



            </div>



            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">



              <a



                href="/ingressos/parque"



                className="rounded-2xl bg-emerald-500 px-6 py-4 text-center font-black text-emerald-950 shadow-xl transition hover:-translate-y-1 hover:bg-emerald-400"



              >



                🎟️ Comprar ingresso do parque



              </a>



              <a



                href="/ingressos/elevador"



                className="rounded-2xl border border-cyan-300/30 bg-cyan-500/15 px-6 py-4 text-center font-black text-cyan-50 shadow-xl transition hover:-translate-y-1 hover:bg-cyan-500/25"



              >



                🚠 Ingresso do Elevador Panorâmico



              </a>



            </div>



          </div>



        </div>



      </section>



      {/* ======================================
 
          ELEVADOR
 
      ====================================== */}



      <section



        id="elevador-panoramico"



        className="relative overflow-hidden px-4 py-24"



      >



        <div className="absolute inset-0 bg-gradient-to-b from-[#06150f] via-[#082519] to-[#0b2418]" />



        <div className="relative z-10 mx-auto max-w-7xl">



          <div className="mb-10 text-center">



            <div className="flex flex-wrap items-center justify-center gap-3">



              <span className="rounded-full border border-yellow-300/30 bg-yellow-400/15 px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-yellow-100">



                ⭐ Experiência única



              </span>



              <span className="rounded-full border border-cyan-300/30 bg-cyan-400/15 px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-cyan-100">



                100 metros de altura



              </span>



            </div>



            <h2 className="mx-auto mt-6 max-w-5xl text-4xl font-black leading-tight text-white md:text-6xl">



              O primeiro Elevador



              Panorâmico da América



              Latina com 100 metros



              de altura



            </h2>



            <p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-emerald-50/80 md:text-xl">



              Viva uma experiência



              única no Parque Mundo



              Novo e contemple a



              Cascata do Avencal e as



              paisagens da Serra



              Catarinense de um ponto



              de vista inesquecível.



            </p>



          </div>



          <div className="overflow-hidden rounded-[2.5rem] border border-cyan-200/20 bg-black shadow-[0_30px_100px_rgba(0,0,0,0.55)]">



            <div className="relative min-h-[360px] md:min-h-[620px]">



              <video



                className="absolute inset-0 h-full w-full object-cover"



                autoPlay



                muted



                loop



                playsInline



                preload="metadata"



                poster="/fotos/elevador-novo.png"



              >



                <source



                  src="/videos/elevador-home.mp4"



                  type="video/mp4"



                />



              </video>



              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/10 to-transparent" />



              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />



              <div className="relative z-10 hidden min-h-[620px] items-center p-10 md:flex">



                <div className="w-full max-w-md rounded-[1.75rem] border border-white/15 bg-black/55 p-7 shadow-2xl backdrop-blur-md">



                  <p className="text-sm font-black uppercase tracking-[0.3em] text-cyan-300">



                    Elevador Panorâmico



                  </p>



                  <h3 className="mt-3 text-4xl font-black leading-tight">



                    Uma experiência



                    impressionante em



                    Urubici



                  </h3>



                  <div className="mt-5 space-y-2 text-sm font-bold text-white/90">



                    <p>



                      📏 100 metros de



                      altura



                    </p>



                    <p>



                      🌄 Vista panorâmica



                    </p>



                    <p>



                      💧 Cascata do



                      Avencal



                    </p>



                    <p>



                      📸 Cenário



                      inesquecível



                    </p>



                  </div>



                  <div className="mt-5 rounded-xl border border-orange-300/30 bg-orange-500/15 p-3 text-sm font-semibold leading-relaxed text-orange-50">



                    ⚠️ O ingresso do



                    Elevador Panorâmico



                    é vendido



                    separadamente do



                    ingresso de entrada



                    do Parque Mundo Novo.



                  </div>



                  <div className="mt-5 flex items-center gap-3">



                    <button



                      type="button"



                      onClick={() =>



                        router.push(



                          "/ingressos/elevador"



                        )



                      }



                      className="rounded-full bg-cyan-400 px-6 py-3 text-center font-black text-cyan-950 shadow-xl transition hover:-translate-y-1 hover:bg-cyan-300 active:scale-95"



                    >



                      🎟️ Comprar ingresso



                      do Elevador



                    </button>



                    <p className="whitespace-nowrap text-2xl font-black">



                      R$ 75,00



                    </p>



                  </div>



                </div>



              </div>



            </div>



            <div className="border-t border-cyan-200/20 bg-gradient-to-b from-[#07150f] to-[#0d2018] p-5 md:hidden">



              <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.06] p-5 shadow-2xl">



                <p className="text-xs font-black uppercase tracking-[0.3em] text-cyan-300">



                  Elevador Panorâmico



                </p>



                <h3 className="mt-3 text-3xl font-black leading-tight text-white">



                  Uma experiência



                  impressionante em



                  Urubici



                </h3>



                <div className="mt-5 grid grid-cols-2 gap-3 text-sm font-bold text-white/90">



                  <div className="rounded-xl bg-white/10 p-3">



                    📏 100 metros



                  </div>



                  <div className="rounded-xl bg-white/10 p-3">



                    🌄 Vista panorâmica



                  </div>



                  <div className="rounded-xl bg-white/10 p-3">



                    💧 Cascata do Avencal



                  </div>



                  <div className="rounded-xl bg-white/10 p-3">



                    📸 Cenário



                    inesquecível



                  </div>



                </div>



                <div className="mt-5 rounded-xl border border-orange-300/30 bg-orange-500/15 p-4 text-sm font-semibold leading-relaxed text-orange-50">



                  ⚠️ O ingresso do



                  Elevador Panorâmico é



                  vendido separadamente



                  do ingresso de entrada



                  do Parque Mundo Novo.



                </div>



                <button



                  type="button"



                  onClick={() =>



                    router.push(



                      "/ingressos/elevador"



                    )



                  }



                  className="mt-5 w-full rounded-full bg-cyan-400 px-6 py-4 text-center font-black text-cyan-950 shadow-xl transition active:scale-95"



                >



                  🎟️ Comprar ingresso do



                  Elevador



                </button>



                <p className="mt-4 text-center text-3xl font-black text-white">



                  R$ 75,00



                </p>



              </div>



            </div>



          </div>



          <div className="mt-8 grid gap-4 md:grid-cols-3">



            <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.06] p-6 shadow-xl">



              <p className="text-4xl">



                🏆



              </p>



              <h3 className="mt-4 text-xl font-black">



                Marco na América Latina



              </h3>



              <p className="mt-3 text-sm leading-relaxed text-emerald-50/75">



                O primeiro Elevador



                Panorâmico da América



                Latina com 100 metros de



                altura.



              </p>



            </div>



            <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.06] p-6 shadow-xl">



              <p className="text-4xl">



                🌄



              </p>



              <h3 className="mt-4 text-xl font-black">



                Paisagem privilegiada



              </h3>



              <p className="mt-3 text-sm leading-relaxed text-emerald-50/75">



                Uma nova perspectiva da



                Cascata do Avencal e das



                montanhas da Serra



                Catarinense.



              </p>



            </div>



            <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.06] p-6 shadow-xl">



              <p className="text-4xl">



                🎟️



              </p>



              <h3 className="mt-4 text-xl font-black">



                Ingresso exclusivo



              </h3>



              <p className="mt-3 text-sm leading-relaxed text-emerald-50/75">



                A atração possui



                ingresso próprio,



                disponível para compra



                no site oficial.



              </p>



            </div>



          </div>



        </div>



      </section>



      {/* ======================================
 
          CONHEÇA
 
      ====================================== */}



      <section



        id="conheca-parque"



        className="px-4 py-20"



      >



        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">



          <div>



            <p className="text-sm font-black uppercase tracking-[0.3em] text-emerald-300">



              Conheça o Parque



            </p>



            <h2 className="mt-4 text-4xl font-black leading-tight md:text-5xl">



              Um destino completo em



              meio à natureza.



            </h2>



          </div>



          <div className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 text-lg leading-relaxed text-emerald-50/85 shadow-2xl">



            O Parque Mundo Novo reúne



            paisagens naturais,



            cachoeiras, mirantes,



            restaurante, camping e



            atrações para visitantes



            que desejam aproveitar o



            melhor da Serra



            Catarinense. O parque



            também é Pet Friendly e o



            camping aceita motorhomes.



          </div>



        </div>



      </section>



      {/* ======================================
 
          ATRAÇÕES
 
      ====================================== */}



      <section className="px-4 pb-20">



        <div className="mx-auto max-w-7xl">



          <p className="text-sm font-black uppercase tracking-[0.3em] text-emerald-300">



            Atrações



          </p>



          <h2 className="mt-4 text-4xl font-black md:text-5xl">



            O que você encontra no



            parque



          </h2>



          <p className="mt-4 max-w-3xl text-base leading-relaxed text-emerald-50/75">



            Natureza, aventura,



            estrutura para famílias e



            experiências para



            aproveitar em um dos



            destinos mais bonitos da



            Serra Catarinense.



          </p>



          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">



            {atracoes.map(



              (item) => (



                <div



                  key={item.titulo}



                  className="group relative min-h-[360px] overflow-hidden rounded-[1.75rem] border border-emerald-300/20 bg-black/40 shadow-xl transition hover:-translate-y-1 hover:border-emerald-300/50"



                >



                  <img



                    src={item.imagem}



                    alt={`${item.titulo} no Parque Mundo Novo em Urubici`}



                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"



                  />



                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/10" />



                  <div className="relative z-10 flex h-full min-h-[360px] flex-col justify-end p-5">



                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-900/80 text-2xl shadow-lg">



                      {item.icone}



                    </div>



                    <h3 className="text-xl font-black text-white">



                      {item.titulo}



                    </h3>



                    <p className="mt-3 text-sm leading-relaxed text-white/85">



                      {item.texto}



                    </p>



                  </div>



                </div>



              )



            )}



          </div>



        </div>



      </section>



      {/* ======================================
 
          PET FRIENDLY
 
      ====================================== */}



      <section



        id="regras-pets"



        className="px-4 pb-20"



      >



        <div className="mx-auto max-w-7xl">



          <div className="overflow-hidden rounded-[2.5rem] border border-emerald-300/20 bg-gradient-to-br from-[#123524] via-[#183d2a] to-[#263f2f] shadow-2xl">



            <div className="grid gap-8 p-6 md:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">



              <div>



                <p className="text-sm font-black uppercase tracking-[0.3em] text-emerald-300">



                  🐾 Parque Pet Friendly



                </p>



                <h2 className="mt-4 text-4xl font-black leading-tight text-white md:text-5xl">



                  Vai trazer seu pet?



                </h2>



                <p className="mt-5 max-w-xl text-lg leading-relaxed text-emerald-50/85">



                  Amamos receber o seu pet! Para



                  garantir a segurança e o



                  bem-estar de todos, algumas



                  regras devem ser seguidas



                  durante a visita.



                </p>



              </div>



              <div className="grid gap-5 sm:grid-cols-2">



                <div className="rounded-[1.75rem] border border-white/15 bg-white/95 p-6 text-zinc-800 shadow-xl">



                  <p className="text-sm font-black uppercase tracking-[0.2em] text-emerald-700">



                    🐶 Todos os cães



                  </p>



                  <div className="mt-5 space-y-4 text-sm font-semibold leading-relaxed text-zinc-700">



                    <p className="flex gap-3">



                      <span className="text-emerald-600">



                        ✓



                      </span>



                      <span>



                        Sempre em guia curta.



                      </span>



                    </p>



                    <p className="flex gap-3">



                      <span className="text-emerald-600">



                        ✓



                      </span>



                      <span>



                        Sob controle do tutor



                        durante toda a permanência



                        no parque.



                      </span>



                    </p>



                  </div>



                </div>



                <div className="rounded-[1.75rem] border border-amber-300/40 bg-amber-50 p-6 text-zinc-800 shadow-xl">



                  <p className="text-sm font-black uppercase tracking-[0.2em] text-amber-800">



                    🐕 Pit bull e raças derivadas



                  </p>



                  <div className="mt-5 space-y-4 text-sm font-semibold leading-relaxed text-zinc-700">



                    <p className="flex gap-3">



                      <span className="text-amber-700">



                        ✓



                      </span>



                      <span>



                        Guia com enforcador.



                      </span>



                    </p>



                    <p className="flex gap-3">



                      <span className="text-amber-700">



                        ✓



                      </span>



                      <span>



                        Focinheira adequada ao



                        porte.



                      </span>



                    </p>



                    <p className="flex gap-3">



                      <span className="text-amber-700">



                        ✓



                      </span>



                      <span>



                        Conduzidos por pessoa



                        maior de 18 anos.



                      </span>



                    </p>



                  </div>



                </div>



              </div>



            </div>



            <div className="border-t border-white/10 bg-black/15 px-6 py-4 text-center text-xs font-semibold leading-relaxed text-emerald-50/70 md:px-10">



              Base legal informada pelo parque:



              Lei nº 14.204/2007 e Decreto nº



              1.047/2025 (SC).



            </div>



          </div>



        </div>



      </section>



      {/* ======================================
 
          COMPRAR INGRESSOS
 
      ====================================== */}



      <section
        id="informacoes-visita"
        className="bg-gradient-to-b from-[#0b2619] to-[#f3f7ef] px-4 py-20"



      >



        <div className="mx-auto max-w-7xl">



          <div className="mx-auto mb-12 max-w-3xl text-center">



            <p className="text-sm font-black uppercase tracking-[0.3em] text-emerald-300">



              Ingressos Online



            </p>



            <h2 className="mt-4 text-4xl font-black text-white md:text-5xl">



              Informações importantes para sua visita



            </h2>



            <p className="mt-5 text-lg leading-relaxed text-emerald-50/80">



              Escolha sua experiência em Urubici, compre pelo site oficial,



              receba seu QR Code por e-mail e apresente na portaria pelo celular.



            </p>



            <div className="mt-6 rounded-2xl border-2 border-emerald-300 bg-emerald-950 p-5 text-left shadow-xl" role="note">
              <p className="text-xl font-black text-emerald-200">👶 Crianças até 10 anos completos: GRATUITO</p>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-white md:text-base">A entrada no Parque Mundo Novo, o camping e o Elevador Panorâmico são gratuitos para crianças até 10 anos completos. A partir de 11 anos, os valores normais são aplicados.</p>
            </div>

        <PromocaoElevador />

            {/* Novo ponto de venda permanente no Centro de Urubici */}
            <div className="mt-6 rounded-2xl border-2 border-emerald-300 bg-emerald-950 p-6 text-left shadow-2xl">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-300">
                📍 Novo ponto de venda permanente
              </p>
              <h3 className="mt-2 text-2xl font-black text-white">
                Ingressos também no Centro de Urubici!
              </h3>
              <p className="mt-3 text-base font-semibold leading-relaxed text-white/90">
                Avenida Adolfo Konder, 2177 — Centro, Urubici/SC.
                <span className="mt-1 block text-emerald-200">Em frente ao Urubici Parque Hotel.</span>
              </p>
              <p className="mt-2 text-sm text-white/75">
                Você também pode comprar na bilheteria do parque ou aqui no site oficial.
              </p>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Avenida%20Adolfo%20Konder%202177%20Urubici%20SC"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-emerald-400 px-5 py-3 font-black text-emerald-950 shadow-lg transition hover:bg-emerald-300 sm:w-auto"
              >
                📍 Como chegar ao ponto de venda ↗
              </a>
            </div>

            {/* Alerta reforçado: animação discreta e acessível */}
            <div role="alert" className="mt-6 rounded-2xl border-4 border-red-500 bg-red-50 p-5 text-left text-red-950 shadow-[0_0_28px_rgba(239,68,68,0.4)] motion-safe:animate-pulse">
              <p className="flex items-center gap-3 text-lg font-black text-red-800 md:text-xl">
                <span aria-hidden="true" className="inline-block motion-safe:animate-pulse text-3xl">🚨</span>
                ATENÇÃO ANTES DE COMPRAR!
              </p>
              <p className="mt-3 text-base font-black">
                Vai fazer Tirolesa, Salto do Pêndulo ou Skybike?
              </p>
              <p className="mt-2 text-sm font-semibold leading-relaxed md:text-base">
                Algumas atividades da Natural Extremo podem já incluir a entrada no Parque Mundo Novo.
              </p>
              <p className="mt-3 rounded-xl bg-red-100 p-3 text-sm font-black leading-relaxed md:text-base">
                CONFIRME PRIMEIRO com a Natural Extremo as condições da atividade escolhida, antes de comprar o ingresso do parque separadamente.
              </p>
              <p className="mt-3 text-sm font-bold">
                Evite pagar duas vezes pelo mesmo acesso!
              </p>
            </div>

            <div className="mt-4 rounded-2xl border border-yellow-200/30 bg-yellow-400/15 p-4 text-left text-sm font-semibold leading-relaxed text-yellow-50">



              ℹ️ Antes de finalizar sua compra, leia também as informações sobre



              validade do ingresso, política de cancelamento, camping,



              estacionamento e demais serviços operados por parceiros.



            </div>



          </div>



          <section id="inclusao-acessibilidade" aria-labelledby="titulo-inclusao" className="mb-8 scroll-mt-24 rounded-3xl border border-emerald-200 bg-white p-5 text-left text-slate-900 shadow-xl sm:p-7">
            <h2 id="titulo-inclusao" className="text-xl font-black text-emerald-900 sm:text-2xl">Inclusão e acessibilidade</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 p-4">
                <h3 className="font-bold text-emerald-900">Meia-entrada — Idosos e PcD</h3>
                <p className="mt-2 text-lg font-black">R$ 30,00</p>
                <p className="mt-2 text-sm leading-relaxed">Para pessoas com 60 anos ou mais e pessoas com deficiência (PcD). Apresente na portaria documento oficial de identificação e comprovante da idade ou da deficiência, como carteira oficial de identificação da pessoa com deficiência, laudo médico ou outro documento válido.</p>
                <div className="mt-4 flex flex-wrap gap-2"><a href="/ingressos/idoso" className="inline-flex rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white">Meia-entrada Parque — R$ 30</a><a href="/ingressos/elevador?categoria=meia" className="inline-flex rounded-xl border border-emerald-800 px-4 py-3 text-sm font-bold text-emerald-900">Meia-entrada Elevador — R$ 37,50</a></div>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-4">
                <h3 className="font-bold text-emerald-900">Pessoas com Transtorno do Espectro Autista (TEA)</h3>
                <p className="mt-2 text-lg font-black text-emerald-900">Parque e Elevador gratuitos</p>
                <p className="mt-2 text-sm leading-relaxed">Não é necessário comprar ingresso ou combo para a própria pessoa com TEA. O acesso ao Elevador é gratuito quando a atração estiver em funcionamento. Apresente na portaria a CIPTEA (Carteira de Identificação da Pessoa com Transtorno do Espectro Autista), laudo médico ou outro documento oficial adequado que comprove a condição, acompanhado de identificação quando necessário.</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-700">Não envie laudos pelo site. Meia-entrada: Parque R$ 30,00 e Elevador R$ 37,50 por pessoa. Não cumulativa com promoções: apenas ingressos inteiros contam para a promoção por quantidade. Para acompanhantes e demais atrações, consulte nossa equipe, respeitados os direitos previstos em lei.</p>
          </section>



        </div>



      </section>



      {/* ======================================
 
          PLANEJE
 
      ====================================== */}



      <section



        id="planeje-sua-visita"



        className="px-4 py-20 text-zinc-800"



      >



        <div className="mx-auto max-w-7xl">



          <p className="text-sm font-black uppercase tracking-[0.3em] text-emerald-600">



            Planeje sua Visita



          </p>



          <h2 className="mt-4 text-4xl font-black md:text-5xl">



            Informações Úteis



          </h2>



          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">



            {planejamento.map(



              (item) => (



                <div



                  key={item.titulo}



                  className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl"



                >



                  <div className="text-4xl">



                    {item.icone}



                  </div>



                  <h3 className="mt-4 text-xl font-black text-zinc-900">



                    {item.titulo}



                  </h3>



                  <p className="mt-3 text-sm leading-relaxed text-zinc-600">



                    {item.texto}



                  </p>



                </div>



              )



            )}



          </div>



          <div className="mt-12 rounded-[2rem] bg-emerald-50 p-5 font-semibold text-emerald-950">



            <p>



              Passados os 7 dias ou



              após a utilização do



              ingresso, não é possível



              solicitar reembolso.



            </p>



            <p className="mt-2">



              Entre em contato pelo{" "}



              <a



                href="https://wa.me/5548933818975?text=Olá!%20Gostaria%20de%20solicitar%20o%20reembolso%20de%20um%20ingresso."



                target="_blank"



                rel="noopener noreferrer"



                className="font-bold text-emerald-600 transition hover:text-emerald-800 hover:underline"



              >



                WhatsApp (48)



                9338-18975



              </a>{" "}



              informando o número do



              pedido. O reembolso é



              feito pelo mesmo meio de



              pagamento utilizado na



              compra e pode levar



              alguns dias úteis,



              conforme prazo do banco



              ou operadora.



            </p>



          </div>



        </div>



      </section>



      {/* ======================================
 
          FAQ
 
      ====================================== */}



      <section className="px-4 py-20 text-zinc-800">



        <div className="mx-auto max-w-7xl">



          <p className="text-sm font-black uppercase tracking-[0.3em] text-emerald-600">



            Dúvidas Frequentes



          </p>



          <h2 className="mt-4 text-4xl font-black md:text-5xl">



            FAQ



          </h2>



          <div className="mt-10 grid gap-6 sm:grid-cols-2">



            {perguntas.map(



              (item) => (



                <div



                  key={item.pergunta}



                  className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl"



                >



                  <h3 className="text-lg font-black text-zinc-900">



                    {item.pergunta}



                  </h3>



                  <p className="mt-3 text-sm leading-relaxed text-zinc-600">



                    {item.resposta}



                  </p>



                </div>



              )



            )}



          </div>



        </div>



      </section>



      {/* ======================================
 
          RODAPÉ
 
      ====================================== */}



      <footer className="border-t border-emerald-950/15 bg-zinc-50 px-4 py-16 text-zinc-600">



        <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 md:grid-cols-3">



          <div>



            <div className="flex items-center gap-3">



              <img



                src="/logo-final.png"



                alt="Parque Mundo Novo em Urubici - site oficial de ingressos"



                className="h-12 w-12 rounded-xl bg-white object-contain p-1 shadow"



              />



              <div>



                <p className="text-base font-black text-zinc-900">



                  Parque Mundo Novo



                </p>



                <p className="text-xs text-zinc-500">



                  Site oficial de



                  ingressos



                </p>



              </div>



            </div>



            <p className="mt-6 text-sm leading-relaxed text-zinc-500">



              Parque ecológico



              localizado em Urubici, na



              Serra Catarinense.



            </p>



            <p className="mt-4 text-xs font-bold text-yellow-600">



              {avaliacaoGoogle}



            </p>



          </div>



          <div>



            <p className="text-lg font-black text-zinc-900">



              Contato



            </p>



            <div className="mt-4 space-y-3 text-sm">



              <p className="flex items-center gap-2">



                📍 SC-110 KM 34 -



                Urubici/SC



              </p>



              <p className="flex items-center gap-2">



                <a



                  href="https://wa.me/5548933818975?text=Olá!%20Gostaria%20de%20tirar%20uma%20dúvida%20sobre%20o%20Parque%20Mundo%20Novo"



                  target="_blank"



                  rel="noopener noreferrer"



                  className="flex items-center gap-2 font-semibold text-zinc-600 transition hover:text-emerald-600"



                >



                  💬 (48) 9338-18975



                  (WhatsApp)



                </a>



              </p>



              <p className="flex items-center gap-2">



                📧



                ingressosparquemundonovo@gmail.com



              </p>



              <p className="flex items-center gap-2">



                🕒 Todos os dias das



                08h às 17h30



              </p>



            </div>



          </div>



          <div>



            <p className="text-lg font-black text-zinc-900">



              Links



            </p>



            <div className="mt-4 space-y-3 text-sm">



              <a



                href="https://instagram.com"



                target="_blank"



                rel="noopener noreferrer"



                className="block transition hover:text-zinc-900"



              >



                📸 Instagram



              </a>



              <a



                href="https://facebook.com"



                target="_blank"



                rel="noopener noreferrer"



                className="block transition hover:text-zinc-900"



              >



                📘 Facebook



              </a>



              <a



                href="/politica-privacidade"



                className="block transition hover:text-zinc-900"



              >



                Política de Privacidade



              </a>



              <a



                href="/termos-de-uso"



                className="block transition hover:text-zinc-900"



              >



                Termos de Uso



              </a>



            </div>



          </div>



        </div>



        <div className="mx-auto mt-12 max-w-7xl border-t border-zinc-200 pt-8 text-center text-xs text-zinc-400">



          ©{" "}



          {new Date().getFullYear()}{" "}



          Parque Mundo Novo - Todos os



          direitos reservados



        </div>



      </footer>



    </main>



  );



}
