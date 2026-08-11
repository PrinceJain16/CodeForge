// backend/queues/submissionQueue.js
const { Queue } = require('bullmq');
const IORedis = require('ioredis');

// Connect to the same Redis Docker instance
const redisConnection = new IORedis({
    host: '127.0.0.1',
    port: 6379,
    maxRetriesPerRequest: null
});

// Initialize the submission queue
const submissionQueue = new Queue('code-submissions', {
    connection: redisConnection
});

module.exports = submissionQueue;