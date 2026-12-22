import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { createCipheriv, createDecipheriv, randomBytes, createHash } from "node:crypto";
const PROJECT_ID = "project-23415fac-67ed-4359-b4f";
const COLECAO = "pmn_push_privado";
export const slots = ["1", "2"] as const;
export type Slot = typeof slots[number];
export type Dispositivo = { token: string; uid: string; dispositivo: string; desde: number; atualizadoEm: number };
export function configPush() {
  if (process.env.PMN_PUSH_ENABLED !== "true") return null;
  const vapid = process.env.PMN_PUSH_VAPID_PUBLIC?.trim() || "";
  const permitidos = new Set((process.env.PMN_PUSH_ADMIN_UIDS || "").split(",").map(x => x.trim()).filter(Boolean));
  const inicio = Date.parse(process.env.PMN_PUSH_START_AT || "");
  const key = Buffer.from(process.env.PMN_PUSH_STORAGE_KEY || "", "base64");
  if (!/^[A-Za-z0-9_-]{80,120}$/.test(vapid) || permitidos.size === 0 || !Number.isFinite(inicio) || key.length !== 32) return null;
  try {
    const conta = JSON.parse(process.env.PMN_PUSH_SERVICE_ACCOUNT_JSON || "");
    if (conta.project_id !== PROJECT_ID || typeof conta.client_email !== "string" || typeof conta.private_key !== "string") return null;
    const app = getApps().find(a => a.name === "pmn-push-admin") ??
      initializeApp({ credential: cert({ projectId: PROJECT_ID, clientEmail: conta.client_email, privateKey: conta.private_key }), projectId: PROJECT_ID }, "pmn-push-admin");
    return { vapid, permitidos, inicio, key, db: getFirestore(app), auth: getAuth(app), messaging: getMessaging(app) };
  } catch { return null; }
}
export type ConfigPush = NonNullable<ReturnType<typeof configPush>>;
export async function adminPush(req: Request, config: ConfigPush) {
  const token = req.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) return null;
  try { const u = await config.auth.verifyIdToken(token, true); return config.permitidos.has(u.uid) ? u.uid : null; } catch { return null; }
}
export function refSlot(config: ConfigPush, slot: Slot) { return config.db.collection(COLECAO).doc("celular-" + slot); }
export function cifrar(config: ConfigPush, slot: Slot, dados: Dispositivo) {
  const iv = randomBytes(12), cipher = createCipheriv("aes-256-gcm", config.key, iv);
  cipher.setAAD(Buffer.from("pmn-push:" + slot));
  const corpo = Buffer.concat([cipher.update(JSON.stringify(dados)), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), corpo]).toString("base64");
}

export function decifrar(config: ConfigPush, slot: Slot, value: unknown): Dispositivo | null {
  if (typeof value !== "string" || value.length > 10000) return null;
  try {
    const b = Buffer.from(value, "base64"), decipher = createDecipheriv("aes-256-gcm",config.key,b.subarray(0,12));
    decipher.setAAD(Buffer.from("pmn-push:" + slot)); decipher.setAuthTag(b.subarray(12,28));
    const d = JSON.parse(Buffer.concat([decipher.update(b.subarray(28)),decipher.final()]).toString());
    if (typeof d.token !== "string" || typeof d.uid !== "string" || typeof d.dispositivo !== "string" ||
        !Number.isFinite(d.desde) || !Number.isFinite(d.atualizadoEm) || !config.permitidos.has(d.uid)) return null;
    return d;
  } catch { return null; }
}
export async function reivindicar(config: ConfigPush, chave: string, slot: Slot, dispositivo: string) {
  const id = createHash("sha256").update(chave + ":" + slot + ":" + dispositivo).digest("hex");
  const ref = config.db.collection(COLECAO).doc("envio-" + id);
  return config.db.runTransaction(async tx => {
    if ((await tx.get(ref)).exists) return null;
    tx.create(ref, { criadoEm: new Date(), estado: "iniciado" });
    return ref;
  });
}
