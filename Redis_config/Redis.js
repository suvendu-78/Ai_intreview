import { Redis } from "ioredis";
const redis = new Redis(`${process.env.REDIS_URL}`);
redis.on("connect", () => {
    console.log("connected successfully");
});
redis.on("error", () => {
    console.log("redis connection failed");
});
redis.on("ready", () => {
    console.log("Redis is ready to accept commands");
});
redis.on("close", () => {
    console.log("Redis connection closed");
});
export default redis;
//# sourceMappingURL=Redis.js.map