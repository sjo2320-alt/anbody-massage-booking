// 예약 저장소. 다음 순서로 고릅니다.
// 1) REDIS_URL / DATABASE_URL (redis://, rediss://) → 일반 Redis (Ample 등)
// 2) Upstash REST 환경변수 → Upstash Redis (Vercel)
// 3) 둘 다 없으면 메모리 (로컬 테스트용, 서버를 끄면 사라짐)
const redisUrl = [process.env.REDIS_URL, process.env.DATABASE_URL].find(u => /^rediss?:\/\//.test(u || ""));
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const persistent = Boolean(redisUrl || (url && token));

let clientP = null;
async function rc() {
  if (!clientP) {
    clientP = (async () => {
      const { createClient } = await import("redis");
      const c = createClient({ url: redisUrl });
      c.on("error", e => console.error("Redis 오류:", e.message));
      await c.connect();
      return c;
    })().catch(e => { clientP = null; throw e; });
  }
  return clientP;
}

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

export const store = redisUrl ? {
  hsetnx: async (k, f, v) => Boolean(Number(await (await rc()).hSetNX(k, f, v))),
  hset: async (k, f, v) => (await rc()).hSet(k, f, v),
  hget: async (k, f) => (await rc()).hGet(k, f) ?? null,
  hdel: async (k, ...f) => f.length ? (await rc()).hDel(k, f) : 0,
  hkeys: async k => (await rc()).hKeys(k),
  hgetall: async k => ({ ...(await (await rc()).hGetAll(k)) })
} : (url && token) ? {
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
