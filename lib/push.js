// 휴대폰 푸시 알림 (ntfy.sh, 무료·가입 불필요). NTFY_TOPIC이 없으면 보내지 않습니다.
// 휴대폰에 ntfy 앱을 설치하고 같은 주제(topic) 이름을 구독하면 예약이 들어올 때 알림이 뜹니다.
const TOPIC = (process.env.NTFY_TOPIC || "").trim();
const SERVER = (process.env.NTFY_SERVER || "https://ntfy.sh").replace(/\/$/, "");

export const pushReady = Boolean(TOPIC);

export async function sendPush(title, text) {
  if (!pushReady) return { ok: false, skipped: true };
  try {
    const r = await fetch(SERVER, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: TOPIC, title, message: text, priority: 5, tags: ["calendar"] }),
      signal: AbortSignal.timeout(8000)
    });
    if (!r.ok) { console.error("푸시 알림 실패", r.status); return { ok: false }; }
    return { ok: true };
  } catch (e) {
    console.error("푸시 알림 오류", e.message);
    return { ok: false };
  }
}
