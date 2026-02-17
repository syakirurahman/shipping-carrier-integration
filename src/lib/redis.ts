import Redis from "ioredis-mock";

export type RedisClient = InstanceType<typeof Redis>;

let redisInstance: RedisClient | null = null;

export function getRedisClient(): RedisClient {
  if (!redisInstance) {
    redisInstance = new Redis();
  }
  return redisInstance;
}
