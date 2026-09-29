import { createClient } from 'redis';

// Note: Using a basic mock pattern if REDIS_URI is not set to keep the app runnable locally without Redis
let redisClient = {
    get: async () => null,
    set: async () => null,
    connect: async () => console.log('Mock Redis Connected'),
    on: () => {}
};

if (process.env.REDIS_URI) {
    redisClient = createClient({ url: process.env.REDIS_URI });
    
    redisClient.on('error', (err) => console.log('Redis Client Error', err));
    redisClient.on('connect', () => console.log('Redis Client Connected'));
    
    // Connect immediately in background
    redisClient.connect().catch(console.error);
}

export default redisClient;
