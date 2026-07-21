import { env } from '../../config/env.js';
import { getRedis } from '../../config/redis.js';
import { RateLimitError } from '../../lib/errors.js';
import { prisma } from '../../config/database.js';

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function dailyRedisKey(userId: string): string {
  return `ai:tutor:tokens:${userId}:${todayKey()}`;
}

function secondsUntilUtcMidnight(): number {
  const now = new Date();
  const midnight = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  return Math.max(60, Math.floor((midnight.getTime() - now.getTime()) / 1000));
}

export async function getDailyTokenUsage(userId: string): Promise<number> {
  try {
    const redis = getRedis();
    const cached = await redis.get(dailyRedisKey(userId));
    if (cached !== null) {
      return Number.parseInt(cached, 10) || 0;
    }
  } catch {
    // Fall through to database aggregation.
  }

  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);

  const aggregate = await prisma.aiTokenUsage.aggregate({
    where: {
      userId,
      createdAt: { gte: startOfDay },
    },
    _sum: { totalTokens: true },
  });

  return aggregate._sum.totalTokens ?? 0;
}

export async function assertTokenBudget(userId: string, estimatedTokens = 0): Promise<void> {
  const used = await getDailyTokenUsage(userId);
  if (used + estimatedTokens > env.AI_DAILY_TOKEN_BUDGET) {
    throw new RateLimitError(
      `Daily AI token budget exceeded (${used}/${env.AI_DAILY_TOKEN_BUDGET} tokens used)`,
    );
  }
}

export async function recordTokenUsage(
  userId: string,
  tokens: number,
): Promise<void> {
  if (tokens <= 0) return;

  try {
    const redis = getRedis();
    const key = dailyRedisKey(userId);
    const total = await redis.incrby(key, tokens);
    if (total === tokens) {
      await redis.expire(key, secondsUntilUtcMidnight());
    }
  } catch {
    // Database row is the source of truth when Redis is unavailable.
  }
}

export function getUsageSummary(used: number) {
  const dailyTokenLimit = env.AI_DAILY_TOKEN_BUDGET;
  return {
    dailyTokenLimit,
    dailyTokensUsed: used,
    remainingTokens: Math.max(0, dailyTokenLimit - used),
    requestCountToday: 0,
  };
}
