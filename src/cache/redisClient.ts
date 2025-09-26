import Redis from "ioredis";

let redis: Redis;

export const initRedis = async () => {
  redis = new Redis(process.env.REDIS_URL!);
  await redis.ping();
  console.log("Redis connected");
};

export const r = () => redis;

export const setPrice = async (coinId: string, price: number) => {
  const key = `price:${coinId}`;
  const payload = JSON.stringify({ price, ts: Date.now() });
  const prev = await redis.get(key);
  await redis.set(key, payload, "EX", 15);
  await redis.lpush(`price:hist:${coinId}`, payload);
  await redis.ltrim(`price:hist:${coinId}`, 0, 119);
  return prev !== payload;
};

export const getPrice = async (coinId: string) => {
  const v = await redis.get(`price:${coinId}`);
  return v ? JSON.parse(v) : null;
};
