import redisClient from "../config/redis.js";

// We need a separate client for subscribing because a subscribed client cannot issue regular commands
let subscriberClient;

if (process.env.REDIS_URI) {
    import('redis').then(({ createClient }) => {
        subscriberClient = createClient({ url: process.env.REDIS_URI });
        subscriberClient.on('error', (err) => console.log('Redis Sub Error', err));
        subscriberClient.connect().catch(console.error);
    });
} else {
    // Mock for local dev without Redis
    subscriberClient = {
        subscribe: async (channel, listener) => {
            console.log(`Mock subscribed to ${channel}`);
        }
    };
}

const PUBLISH_CHANNEL = 'flag-updates';

export const publishFlagUpdate = async (projectId, environmentKey, flagKey) => {
    const message = JSON.stringify({ projectId, environmentKey, flagKey, timestamp: Date.now() });
    
    if (process.env.REDIS_URI && redisClient) {
        await redisClient.publish(PUBLISH_CHANNEL, message);
    } else {
        // Local pubsub fallback if Redis is not configured
        if (global.localPubSub) {
            global.localPubSub.forEach(listener => listener(message));
        }
    }
};

export const subscribeToFlagUpdates = async (listener) => {
    if (process.env.REDIS_URI && subscriberClient) {
        await subscriberClient.subscribe(PUBLISH_CHANNEL, listener);
    } else {
        if (!global.localPubSub) global.localPubSub = [];
        global.localPubSub.push(listener);
    }
};
