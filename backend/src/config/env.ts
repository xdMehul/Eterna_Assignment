import * as dotenv from 'dotenv';
dotenv.config(); // Loads .env file into process.env

// Utility to ensure required ENV vars exist
function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`❌ Missing required environment variable: ${key}`);
  }
  return value;
}

export const ENV = {
  PORT: process.env.PORT || '3000',
  DATABASE_URL: requireEnv('DATABASE_URL'),
  REDIS_URL: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
  SOLANA_CLUSTER: process.env.SOLANA_CLUSTER || 'devnet',
};