import { NextRequest, NextResponse } from "next/server";
import { Timestamp } from "firebase-admin/firestore";
import { avisoAgencia, avisoCamping, type AvisoReserva } from "@/lib/avisos-reservas-push";
import { configPush, decifrar, refSlot, reivindicar, slots } from "@/lib/push-admin-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=60;
export async function GET(req:NextRequest){
  const secret=process.env.CRON_SECRET;
  if(!secret||req.headers.get("authorization")!=="Bearer "+secret)return NextResponse.json({ok:false},{status:401});
  const c=configPush();if(!c)return NextResponse.json({ok:true,habilitado:false});
  try{
    const aparelhos=(await Promise.all(slots.map(async slot=>({slot,cadastro:decifrar(c,slot,(await refSlot(c,slot).get()).data()?.dados)})))).flatMap(v=>v.cadastro?[{slot:v.slot,cadastro:v.cadastro}]:[]);
    if(!aparelhos.length)return NextResponse.json({ok:true,aparelhos:0});
    const agora=Date.now(),inicio=Math.max(c.inicio,agora-30*60_000);
    if(inicio>agora)return NextResponse.json({ok:true,habilitado:false});
    const iso=new Date(inicio).toISOString(),pedidos=c.db.collection("pedidos"),reservas=c.db.collection("reservas_agencias");
    const campos=["dataVisita","totalVisitantes","adultos","idosos","criancas","statusPagamento","statusOperacional","ocultarNoAdmin","pagamentoConfirmadoEm","createdAt"];
    const [camping,antecipadas,chegadas]=await Promise.all([
      pedidos.where("pagamentoConfirmadoEm",">=",iso).orderBy("pagamentoConfirmadoEm").limit(250).select("tipo","produto","dataEntrada","quantidadePessoas","tipoCamping","noites","statusPagamento","statusOperacional","ocultarNoAdmin","testeEfi","cortesia","pagamentoConfirmadoEm").get(),
      reservas.where("pagamentoConfirmadoEm",">=",iso).orderBy("pagamentoConfirmadoEm").limit(250).select(...campos).get(),
      reservas.where("createdAt",">=",Timestamp.fromMillis(inicio)).orderBy("createdAt").limit(250).select(...campos).get()
    ]);
    const eventos=new Map<string,AvisoReserva>();
    camping.docs.forEach(d=>{const a=avisoCamping({...d.data(),id:d.id});if(a)eventos.set(a.chave,a);});
    [...antecipadas.docs,...chegadas.docs].forEach(d=>{const a=avisoAgencia({...d.data(),id:d.id});if(a)eventos.set(a.chave,a);});
    const novos=[...eventos.values()].filter(a=>a.em>=inicio&&a.em<=agora);let aceitos=0,falhas=0;
    const prazo=Date.now()+35_000;
    for(const a of novos){
      if(Date.now()>=prazo)break;
      await Promise.all(aparelhos.map(async({slot,cadastro})=>{
        if(a.em<cadastro.desde||cadastro.atualizadoEm<agora-90*86400_000)return;
        const atual=decifrar(c,slot,(await refSlot(c,slot).get()).data()?.dados);
        if(!atual||atual.dispositivo!==cadastro.dispositivo||atual.token!==cadastro.token)return;
        const envio=await reivindicar(c,a.chave,slot,cadastro.dispositivo);if(!envio)return;
        try{
          await c.messaging.send({token:cadastro.token,notification:{title:a.titulo,body:a.corpo},webpush:{fcmOptions:{link:"https://www.parquemundonovooficial.com.br"+a.link},headers:{TTL:"1800"},notification:{icon:"/icon-192.png",tag:envio.id}}});
          aceitos++;await envio.update({estado:"aceito"}).catch(()=>{});
        }catch{falhas++;await envio.update({estado:"falhou"}).catch(()=>{});}
      }));
    }
    return NextResponse.json({ok:true,avisos:novos.length,aceitos,falhas});
  }catch{return NextResponse.json({ok:false},{status:500});}
}
