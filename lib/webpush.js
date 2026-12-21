// 관리자 앱(홈 화면에 추가한 /admin)으로 보내는 웹 푸시 알림.
// VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY 환경변수가 있어야 동작합니다.
import crypto from "node:crypto";
import webpush from "web-push";
import { store } from "./store.js";

const PUB = process.env.VAPID_PUBLIC_KEY || "";
const PRIV = process.env.VAPID_PRIVATE_KEY || "";
export const webPushReady = Boolean(PUB && PRIV);
if (webPushReady) webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@anbody.local", PUB, PRIV);

const KEY = "pushsubs";
const idOf = endpoint => crypto.createHash("sha256").update(endpoint).digest("hex").slice(0, 24);

export const publicKey = () => PUB;

export async function addSub(sub) {
  if (!sub || typeof sub.endpoint !== "string" || !/^https:\/\//.test(sub.endpoint) || !sub.keys?.p256dh || !sub.keys?.auth) return false;
  await store.hset(KEY, idOf(sub.endpoint), JSON.stringify({ endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } }));
  return true;
}
export async function removeSub(endpoint) {
  if (typeof endpoint === "string") await store.hdel(KEY, idOf(endpoint));
}
export async function countSubs() {
  return (await store.hkeys(KEY)).length;
}

export async function notifyAll(payload) {
  if (!webPushReady) return { ok: false, sent: 0 };
  const all = Object.entries(await store.hgetall(KEY));
  let sent = 0;
  await Promise.all(all.map(async ([id, raw]) => {
    try {
      await webpush.sendNotification(JSON.parse(raw), JSON.stringify(payload), { TTL: 86400, urgency: "high" });
      sent++;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) await store.hdel(KEY, id);
      else console.error("웹 푸시 실패", e.statusCode || e.message);
    }
  }));
  return { ok: sent > 0, sent };
}
