import crypto from "node:crypto";
import { SHOP, COURSES } from "./config.js";
import { store, persistent } from "./store.js";
import { sendSms, smsReady } from "./sms.js";
import { sendPush } from "./push.js";
import { notifyAll, addSub, removeSub, countSubs, publicKey, webPushReady } from "./webpush.js";

const WD = ["일", "월", "화", "수", "목", "금", "토"];
const pad = n => String(n).padStart(2, "0");
const toMin = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
const hm = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const disp = m => hm(m % 1440); // 24:30 → 00:30
// 예약 시작 가능 시각 (분). 마지막 시각이 오픈보다 이르면 다음 날 새벽 (예: 02:00 → 26:00)
const OPEN_M = toMin(SHOP.open);
const LAST_M = (c => c < OPEN_M ? c + 1440 : c)(toMin(SHOP.lastStart));

// 한국 시간 기준 오늘 날짜와 현재 분
function nowKST() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date()).map(x => [x.type, x.value]));
  let date = `${p.year}-${p.month}-${p.day}`, min = +p.hour * 60 + +p.minute;
  // 새벽(00:00~마지막 예약 시각)은 전날 영업일로 봅니다
  if (LAST_M >= 1440 && min <= LAST_M - 1440) { date = addDays(date, -1); min += 1440; }
  return { date, min };
}
const dow = d => { const [y, m, dd] = d.split("-").map(Number); return new Date(Date.UTC(y, m - 1, dd)).getUTCDay(); };
const addDays = (d, n) => { const [y, m, dd] = d.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1, dd + n)); return t.toISOString().slice(0, 10); };
const label = d => { const [, m, dd] = d.split("-").map(Number); return `${m}/${dd}(${WD[dow(d)]})`; };
const cells = (start, min) => { const o = []; for (let m = start; m < start + min; m += SHOP.step) o.push(hm(m)); return o; };

const fail = (res, status, code, error) => send(res, status, { code, error });
const send = (res, status, body) => { res.statusCode = status; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(body)); };
const pad4 = r => String(r.startMin ?? toMin(r.start)).padStart(4, "0");
const clean = (s, n) => String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, n);

export async function config(req, res) {
  send(res, 200, { shop: { ...SHOP, ownerPhone: undefined, openMin: OPEN_M, lastMin: LAST_M }, courses: COURSES, today: nowKST().date, persistent, smsReady });
}

export async function slots(req, res) {
  const date = new URL(req.url, "http://x").searchParams.get("date") || "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail(res, 400, "input", "날짜 형식이 잘못됐어요.");
  send(res, 200, { date, taken: await store.hkeys("taken:" + date) });
}

export async function book(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "POST만 가능합니다." });
  const b = req.body || {};
  const course = COURSES.find(c => c.id === b.course);
  const opt = course?.options.find(o => o.min === Number(b.min));
  const date = String(b.date || "");
  const name = clean(b.name, 30), phone = clean(b.phone, 24).replace(/[^\d+\- ]/g, "").trim(), memo = clean(b.memo, 300);
  const LANGS = { ko: "", en: "영어", zh: "중국어", ja: "일본어" };
  const lang = b.lang in LANGS ? b.lang : "ko";
  const people = Math.min(Math.max(parseInt(b.people) || 1, 1), SHOP.maxPeople);
  if (!course || !opt) return fail(res, 400, "input", "메뉴와 시간(분)을 선택해 주세요.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail(res, 400, "input", "날짜를 선택해 주세요.");
  if (!/^\d{2}:\d{2}$/.test(b.start || "")) return fail(res, 400, "input", "시간을 선택해 주세요.");
  if (!name) return fail(res, 400, "input", "이름을 입력해 주세요.");
  if (phone.replace(/\D/g, "").length < 8) return fail(res, 400, "input", "연락처를 확인해 주세요.");
  
  const now = nowKST(), start = toMin(b.start);
  if (date < now.date || date > addDays(now.date, SHOP.days - 1)) return fail(res, 400, "date", "예약할 수 없는 날짜예요.");
  if (SHOP.closedWeekdays.includes(dow(date))) return fail(res, 400, "date", "휴무일이에요.");
  if ((start - OPEN_M) % SHOP.step || start < OPEN_M || start > LAST_M) return fail(res, 400, "time", "예약할 수 없는 시간이에요.");
  if (date === now.date && start <= now.min) return fail(res, 400, "time", "이미 지난 시간이에요.");

  const id = date.replace(/-/g, "") + "-" + b.start.replace(":", "") + "-" + crypto.randomBytes(3).toString("hex");
  const key = "taken:" + date, want = cells(start, opt.min), got = [];
  for (const t of want) {
    if (await store.hsetnx(key, t, id)) got.push(t);
    else { await store.hdel(key, ...got); return fail(res, 409, "taken", "방금 다른 분이 이 시간을 예약했어요. 다른 시간을 골라 주세요."); }
  }
  const realDate = start >= 1440 ? addDays(date, 1) : date;
  const rec = { id, lang, date, realDate, startMin: start, start: disp(start), end: disp(start + opt.min), course: course.name, min: opt.min, people, price: opt.price * people, name, phone, memo, created: new Date().toISOString() };
  try { await store.hset("bookings", id, JSON.stringify(rec)); }
  catch (e) { await store.hdel(key, ...got); throw e; }

  const line = `${label(realDate)} ${start >= 1440 ? "새벽 " : ""}${rec.start}-${rec.end}`;
  const ownerText = `[새 예약${LANGS[lang] ? "·외국인(" + LANGS[lang] + ")" : ""}] ${line}\n${course.name} ${opt.min}분 ${people}명\n${name} ${phone}${memo ? "\n요청: " + memo : ""}`;
  const [sms, push, wp] = await Promise.all([
    sendSms(process.env.OWNER_PHONE || SHOP.ownerPhone, ownerText),
    sendPush(`새 예약 · ${name} · ${rec.start}`, ownerText),
    notifyAll({ title: `새 예약 · ${label(realDate)} ${rec.start}`, body: `${course.name} ${opt.min}분 ${people}명 · ${name} ${phone}${memo ? "\n요청: " + memo : ""}`, tag: id, url: "/admin" }).catch(e => { console.error(e); return { ok: false }; })
  ]);
  if (process.env.CUSTOMER_SMS === "on" && lang === "ko") {
    await sendSms(phone, `[${SHOP.name}] ${name}님 예약이 접수되었습니다.\n${line} ${course.name} ${opt.min}분\n변경·취소는 매장으로 연락 주세요.`);
  }
  send(res, 200, { ok: true, booking: { id, date, realDate, startMin: start, start: rec.start, end: rec.end, course: rec.course, min: rec.min, people, price: rec.price }, ownerNotified: (sms.ok && !sms.dryRun) || push.ok || wp.ok });
}

function isAdmin(req) {
  const pw = process.env.ADMIN_PASSWORD || "";
  const given = String(req.headers["x-admin-password"] || "");
  if (!pw) return !persistent; // 로컬 테스트에선 비밀번호 없이 허용
  const a = Buffer.from(pw), g = Buffer.from(given);
  return a.length === g.length && crypto.timingSafeEqual(a, g);
}

export async function admin(req, res) {
  if (!isAdmin(req)) return send(res, 401, { error: "비밀번호가 맞지 않아요." });
  if (req.method === "GET") {
    const all = Object.values(await store.hgetall("bookings")).map(s => JSON.parse(s));
    const today = nowKST().date;
    const list = all.filter(r => r.date >= addDays(today, -7)).sort((a, b) => (a.date + pad4(a)).localeCompare(b.date + pad4(b)));
    return send(res, 200, { today, list });
  }
  if (req.method === "POST" && req.body?.action === "cancel") {
    const id = String(req.body.id || "");
    const raw = await store.hget("bookings", id);
    if (!raw) return send(res, 404, { error: "없는 예약이에요." });
    const r = JSON.parse(raw);
    const key = "taken:" + r.date, mine = [];
    for (const t of cells(r.startMin ?? toMin(r.start), r.min)) if ((await store.hget(key, t)) === id) mine.push(t);
    await store.hdel(key, ...mine);
    await store.hdel("bookings", id);
    return send(res, 200, { ok: true });
  }
  send(res, 400, { error: "잘못된 요청" });
}

export async function push(req, res) {
  if (req.method === "GET") return send(res, 200, { key: publicKey(), ready: webPushReady });
  if (!isAdmin(req)) return send(res, 401, { error: "비밀번호가 맞지 않아요." });
  const b = req.body || {};
  if (b.action === "subscribe") {
    if (!webPushReady) return send(res, 503, { error: "알림 설정이 아직 안 되어 있어요." });
    if (!(await addSub(b.sub))) return send(res, 400, { error: "알림 등록 정보가 잘못됐어요." });
    return send(res, 200, { ok: true, devices: await countSubs() });
  }
  if (b.action === "unsubscribe") { await removeSub(b.endpoint); return send(res, 200, { ok: true }); }
  if (b.action === "test") {
    const r = await notifyAll({ title: "ANBODY 알림 테스트", body: "이 알림이 보이면 예약 알림이 정상이에요.", tag: "test", url: "/admin" });
    return send(res, 200, { ok: r.ok, sent: r.sent });
  }
  send(res, 400, { error: "잘못된 요청" });
}
