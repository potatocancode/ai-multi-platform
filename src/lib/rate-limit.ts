import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const hasUpstash =
  !!process.env.UPSTASH_REDIS_REST_URL &&
  !!process.env.UPSTASH_REDIS_REST_TOKEN;

const redis = hasUpstash ? Redis.fromEnv() : null;

export const PLAN_LIMITS = {
  free: 20,
  pro: 1000,
  enterprise: 10000,
} as const;

export type PlanLimitKey = keyof typeof PLAN_LIMITS;

const limiters: Record<PlanLimitKey, Ratelimit | null> = {
  free: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.fixedWindow(PLAN_LIMITS.free, "1 d"),
        analytics: true,
        prefix: "rl:free",
      })
    : null,
  pro: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.fixedWindow(PLAN_LIMITS.pro, "1 d"),
        analytics: true,
        prefix: "rl:pro",
      })
    : null,
  enterprise: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.fixedWindow(PLAN_LIMITS.enterprise, "1 d"),
        analytics: true,
        prefix: "rl:enterprise",
      })
    : null,
};

/**
 * Check daily message quota.
 * If Upstash is not configured (e.g., dev without Redis), this is a no-op
 * (returns ok=true). Production must configure UPSTASH_REDIS_REST_URL.
 */
export async function checkDailyLimit(
  userId: string,
  plan: PlanLimitKey
): Promise<{ ok: boolean; remaining: number; limit: number }> {
  const limiter = limiters[plan];
  const limit = PLAN_LIMITS[plan];

  if (!limiter) {
    // No Redis configured — fail-open in dev
    return { ok: true, remaining: limit, limit };
  }

  const result = await limiter.limit(`u:${userId}`);
  return {
    ok: result.success,
    remaining: result.remaining,
    limit: result.limit,
  };
}

export function isUpstashConfigured(): boolean {
  return hasUpstash;
}
