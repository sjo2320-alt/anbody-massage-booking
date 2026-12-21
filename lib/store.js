// 예약 저장소. Upstash Redis 환경변수가 있으면 그걸 쓰고,
// 없으면 메모리에 저장합니다(로컬 테스트용, 서버를 끄면 사라짐).
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const persistent = Boolean(url && token);

async function redis(...args) {
  const r = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(args)
  });
  const j = await r.json();
  if (j.error) throw new Error("Redis: " + j.error);
  return j.result;
}

const mem = new Map();
const h = k => { if (!mem.has(k)) mem.set(k, new Map()); return mem.get(k); };

export const store = persistent ? {
  hsetnx: async (k, f, v) => (await redis("HSETNX", k, f, v)) === 1,
  hset: (k, f, v) => redis("HSET", k, f, v),
  hget: (k, f) => redis("HGET", k, f),
  hdel: (k, ...f) => f.length ? redis("HDEL", k, ...f) : 0,
  hkeys: k => redis("HKEYS", k),
  hgetall: async k => {
    const a = (await redis("HGETALL", k)) || [];
    const o = {};
    for (let i = 0; i < a.length; i += 2) o[a[i]] = a[i + 1];
    return o;
  }
} : {
  hsetnx: async (k, f, v) => { const m = h(k); if (m.has(f)) return false; m.set(f, v); return true; },
  hset: async (k, f, v) => { h(k).set(f, v); },
  hget: async (k, f) => h(k).get(f) ?? null,
  hdel: async (k, ...f) => { f.forEach(x => h(k).delete(x)); },
  hkeys: async k => [...h(k).keys()],
  hgetall: async k => Object.fromEntries(h(k))
};
