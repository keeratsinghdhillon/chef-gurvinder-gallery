import { Redis } from "@upstash/redis";

/**
 * Tiny key-value layer. Production uses Upstash Redis (Vercel Marketplace → Storage).
 * Local dev without Redis env vars falls back to in-memory storage (data resets on restart).
 */
interface KV {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
  /** Increment a counter that expires after `ttlSeconds` (used for rate limiting). */
  hit(key: string, ttlSeconds: number): Promise<number>;
}

let instance: KV | undefined;

function redisFromEnv(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? new Redis({ url, token }) : null;
}

export function kv(): KV {
  if (instance) return instance;
  const redis = redisFromEnv();
  if (redis) {
    instance = {
      async get<T>(key: string) {
        return (await redis.get<T>(key)) ?? null;
      },
      async set(key, value) {
        await redis.set(key, value);
      },
      async hit(key, ttl) {
        const n = await redis.incr(key);
        if (n === 1) await redis.expire(key, ttl);
        return n;
      },
    };
    return instance;
  }
  if (process.env.VERCEL_ENV === "production" || process.env.VERCEL_ENV === "preview") {
    throw new Error("Storage is not configured: connect an Upstash Redis database to this Vercel project.");
  }
  console.warn("[dev] No Redis env vars found — using in-memory storage.");
  const mem = ((globalThis as any).__cgMem ??= new Map<string, { v: unknown; exp?: number }>()) as Map<string, { v: unknown; exp?: number }>;
  const live = (key: string) => {
    const e = mem.get(key);
    if (e?.exp && e.exp < Date.now()) mem.delete(key);
    return mem.get(key);
  };
  instance = {
    async get<T>(key: string) {
      return (live(key)?.v as T) ?? null;
    },
    async set(key, value) {
      mem.set(key, { v: structuredClone(value) });
    },
    async hit(key, ttl) {
      const e = live(key);
      const n = ((e?.v as number) ?? 0) + 1;
      mem.set(key, { v: n, exp: e?.exp ?? Date.now() + ttl * 1000 });
      return n;
    },
  };
  return instance;
}
