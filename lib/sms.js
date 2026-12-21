// 솔라피(SOLAPI) 문자 발송. 키가 없으면 실제로 보내지 않고 서버 로그에만 남깁니다.
import crypto from "node:crypto";
import { SHOP } from "./config.js";

const KEY = process.env.SOLAPI_API_KEY;
const SECRET = process.env.SOLAPI_API_SECRET;
const FROM = (process.env.SMS_FROM || SHOP.ownerPhone || "").replace(/\D/g, "");

export const smsReady = Boolean(KEY && SECRET && FROM);

export async function sendSms(to, text) {
  to = String(to || "").replace(/\D/g, "");
  if (!to) return { ok: false, error: "받는 번호 없음" };
  if (!smsReady) {
    console.log(`[문자 테스트 모드] → ${to}\n${text}\n`);
    return { ok: true, dryRun: true };
  }
  const date = new Date().toISOString();
  const salt = crypto.randomBytes(16).toString("hex");
  const signature = crypto.createHmac("sha256", SECRET).update(date + salt).digest("hex");
  try {
    const r = await fetch("https://api.solapi.com/messages/v4/send", {
      method: "POST",
      headers: {
        Authorization: `HMAC-SHA256 apiKey=${KEY}, date=${date}, salt=${salt}, signature=${signature}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: { to, from: FROM, text } })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { console.error("문자 발송 실패", r.status, j); return { ok: false, error: j.errorMessage || r.status }; }
    return { ok: true };
  } catch (e) {
    console.error("문자 발송 오류", e);
    return { ok: false, error: e.message };
  }
}
