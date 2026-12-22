"use client";
import { useEffect,useState } from "react";
import { auth } from "@/lib/firebase";
import { getMessaging,getToken,deleteToken,isSupported,onMessage } from "firebase/messaging";
type Slot="1"|"2";
type Estado={habilitado:boolean;vapid?:string;ativo?:Slot|null};
function idAparelho(){const k="pmn.push.dispositivo";let id=localStorage.getItem(k);if(!id){id=crypto.randomUUID();localStorage.setItem(k,id);}return id;}
async function requisicao(method:string,dispositivo:string,dados?:object){
  const user=auth.currentUser;if(!user)throw new Error("Entre novamente no painel.");
  const token=await user.getIdToken(),r=await fetch("/api/admin/push"+(method==="GET"?"?dispositivo="+encodeURIComponent(dispositivo):""),{method,headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},...(dados?{body:JSON.stringify(dados)}:{}),cache:"no-store"});
  const j=await r.json();if(!r.ok)throw new Error(j.erro||"Não foi possível concluir.");return j;
}
async function registrarWorker(){
  const reg=await navigator.serviceWorker.register("/admin/push-sw.js",{scope:"/admin/"});if(reg.active)return reg;
  const worker=reg.installing||reg.waiting;if(!worker)throw new Error("Atualize o painel e tente novamente.");
  await new Promise<void>((resolve,reject)=>{const timer=window.setTimeout(()=>reject(new Error("A instalação ainda não terminou.")),10000);function verificar(){if(worker?.state==="activated"){window.clearTimeout(timer);resolve();}else if(worker?.state==="redundant"){window.clearTimeout(timer);reject(new Error("Não foi possível instalar."));}}worker.addEventListener("statechange",verificar);verificar();});
  return reg;
}
export function AvisosNoCelular(){
  const [estado,setEstado]=useState<Estado|null>(null),[mensagem,setMensagem]=useState(""),[ocupado,setOcupado]=useState(false),[slot,setSlot]=useState<Slot>("1"),[ios,setIos]=useState(false),[instalado,setInstalado]=useState(false);
  useEffect(()=>{let vivo=true;let unsub:(()=>void)|undefined;setIos(/iPhone|iPad|iPod/i.test(navigator.userAgent));setInstalado(window.matchMedia("(display-mode: standalone)").matches||Boolean((navigator as Navigator&{standalone?:boolean}).standalone));
    async function iniciar(){try{const d:Estado=await requisicao("GET",idAparelho());if(!vivo)return;setEstado(d);if(d.ativo)setSlot(d.ativo);if(d.habilitado&&await isSupported()&&vivo)unsub=onMessage(getMessaging(auth.app),p=>{if(vivo)setMensagem([p.notification?.title,p.notification?.body].filter(Boolean).join(" · "));});}catch{if(vivo)setMensagem("Notificações indisponíveis para este acesso.");}}void iniciar();
    return()=>{vivo=false;unsub?.();};},[]);
  async function ativar(){
    if(!estado?.habilitado||!estado.vapid)return;
    if(ios&&!instalado){setMensagem("Adicione o painel à Tela de Início e abra pelo ícone.");return;}
    if(!("Notification" in window)||!("serviceWorker" in navigator)){setMensagem("Este navegador não oferece notificações.");return;}
    setOcupado(true);try{
      if(await Notification.requestPermission()!=="granted")throw new Error("Permissão de notificações não concedida.");
      if(!(await isSupported()))throw new Error("Notificações incompatíveis com este aparelho.");
      const reg=await registrarWorker(),token=await getToken(getMessaging(auth.app),{vapidKey:estado.vapid,serviceWorkerRegistration:reg});
      if(!token)throw new Error("Não foi possível obter cadastro.");
      const r=await requisicao("POST",idAparelho(),{slot,token,dispositivo:idAparelho()});setEstado({...estado,ativo:r.ativo});setMensagem("Notificações ativadas neste aparelho.");
    }catch(e){setMensagem(e instanceof Error?e.message:"Não foi possível ativar.");}finally{setOcupado(false);}
  }
  async function desativar(){if(!estado?.ativo)return;setOcupado(true);try{await requisicao("DELETE",idAparelho(),{slot:estado.ativo,dispositivo:idAparelho()});await deleteToken(getMessaging(auth.app)).catch(()=>{});setEstado({...estado,ativo:null});setMensagem("Notificações desativadas.");}catch(e){setMensagem(e instanceof Error?e.message:"Não foi possível desativar.");}finally{setOcupado(false);}}
  return <details className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 print:hidden">
    <summary className="cursor-pointer font-bold text-emerald-900">🔔 Avisos no celular</summary>
    <p className="mt-2 text-sm text-slate-700">Instale o painel na Tela de Início. Receba avisos de reservas confirmadas de camping, agências e guias.</p>
    {ios&&!instalado&&<p className="mt-2 text-sm">No Safari, toque em Compartilhar → Adicionar à Tela de Início e abra o ícone Painel PMN.</p>}
    {!estado?.habilitado?<p className="mt-2 text-sm text-slate-600">{estado?"Envio ao celular aguardando configuração.":"Consultando disponibilidade..."}</p>:
    <div className="mt-3 flex flex-wrap items-center gap-2">{estado.ativo?<><span className="text-sm font-semibold text-green-800">Celular {estado.ativo} cadastrado</span><button type="button" disabled={ocupado} onClick={ativar} className="rounded-lg border px-3 py-2 text-sm">Renovar neste aparelho</button><button type="button" disabled={ocupado} onClick={desativar} className="rounded-lg border px-3 py-2 text-sm">Desativar neste aparelho</button></>:
    <><label className="text-sm">Aparelho <select className="rounded border p-2" value={slot} onChange={e=>setSlot(e.target.value as Slot)}><option value="1">Celular 1</option><option value="2">Celular 2</option></select></label><button type="button" disabled={ocupado} onClick={ativar} className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white">Ativar notificações</button></>}</div>}
    {mensagem&&<p role="status" className="mt-2 break-words text-sm font-semibold">{mensagem}</p>}
  </details>;
}
