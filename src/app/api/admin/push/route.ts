import { NextRequest, NextResponse } from "next/server";
import { adminPush, cifrar, configPush, decifrar, refSlot, slots, type Slot } from "@/lib/push-admin-server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (value: object, status = 200) => NextResponse.json(value, { status, headers: { "Cache-Control": "no-store" } });
const validoId = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);
const validoSlot = (v: unknown): v is Slot => slots.includes(v as Slot);
async function entrada(req: NextRequest) {
  if (req.headers.get("origin") !== "https://www.parquemundonovooficial.com.br") return null;
  try { const t=await req.text(); return t.length>6000?null:JSON.parse(t); } catch { return null; }
}
export async function GET(req: NextRequest) {
  const c=configPush(); if(!c)return json({habilitado:false});
  const uid=await adminPush(req,c); if(!uid)return json({erro:"Não autorizado"},403);
  try {
    const id=req.nextUrl.searchParams.get("dispositivo"); let ativo:Slot|null=null;
    if(validoId(id)) for(const s of slots){const atual=decifrar(c,s,(await refSlot(c,s).get()).data()?.dados);if(atual?.uid===uid&&atual.dispositivo===id)ativo=s;}
    return json({habilitado:true,vapid:c.vapid,ativo});
  }catch{return json({erro:"Consulta indisponível."},500);}
}
export async function POST(req: NextRequest) {
  const c=configPush();if(!c)return json({erro:"Notificações ainda não configuradas"},503);
  const uid=await adminPush(req,c);if(!uid)return json({erro:"Não autorizado"},403);
  const d=await entrada(req);
  if(!d||!validoSlot(d.slot)||!validoId(d.dispositivo)||typeof d.token!=="string"||!/^[-A-Za-z0-9_:.]{30,4096}$/.test(d.token))return json({erro:"Dados inválidos"},400);
  const slot:Slot=d.slot, outro:Slot=slot==="1"?"2":"1";
  try {
    const ref=refSlot(c,slot), refOutro=refSlot(c,outro);
    const r=await c.db.runTransaction(async tx=>{
      const [s,so]=await Promise.all([tx.get(ref),tx.get(refOutro)]);
      const a=decifrar(c,slot,s.data()?.dados), b=decifrar(c,outro,so.data()?.dados);
      if(s.exists&&(!a||a.uid!==uid||a.dispositivo!==d.dispositivo))return "ocupado";
      if(b&&(b.token===d.token||b.dispositivo===d.dispositivo))return "outro";
      const agora=Date.now();tx.set(ref,{dados:cifrar(c,slot,{uid,token:d.token,dispositivo:d.dispositivo,desde:a?.desde??agora,atualizadoEm:agora})});return "ok";
    });
    return r==="ok"?json({ativo:slot}):json({erro:r==="ocupado"?"Este cadastro já está ocupado por outro aparelho.":"O aparelho já ocupa o outro cadastro."},409);
  }catch{return json({erro:"Não foi possível cadastrar."},500);}
}
export async function DELETE(req:NextRequest){
  const c=configPush();if(!c)return json({erro:"Notificações não configuradas"},503);
  const uid=await adminPush(req,c);if(!uid)return json({erro:"Não autorizado"},403);
  const d=await entrada(req);if(!d||!validoSlot(d.slot)||!validoId(d.dispositivo))return json({erro:"Cadastro inválido"},400);
  const slot:Slot=d.slot;
  try{
    const ref=refSlot(c,slot);
    const ok=await c.db.runTransaction(async tx=>{
      const a=decifrar(c,slot,(await tx.get(ref)).data()?.dados);
      if(!a||a.uid!==uid||a.dispositivo!==d.dispositivo)return false;tx.delete(ref);return true;
    });
    return ok?json({ativo:null}):json({erro:"Cadastro não encontrado neste aparelho."},409);
  }catch{return json({erro:"Não foi possível desativar."},500);}
}
