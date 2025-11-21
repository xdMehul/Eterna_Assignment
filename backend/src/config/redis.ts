import { ENV } from './env';
import { Redis } from 'ioredis';

export const redis = new Redis("redis://127.0.0.1:6379", {
  maxRetriesPerRequest: null,  // ⚠ REQUIRED for BullMQ
  enableReadyCheck: false
});