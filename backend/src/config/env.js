import dotenv from 'dotenv';

dotenv.config();

const requiredEnv = ['MONGODB_URI', 'JWT_SECRET'];

for (const key of requiredEnv) {
  if (!process.env[key] || !process.env[key].trim()) {
    console.error(`[CONFIG ERROR] Missing required environment variable: ${key}`);
    console.error('Copy backend/.env.example to backend/.env and configure all required values.');
    process.exit(1);
  }
}

if (process.env.JWT_SECRET.trim().length < 24) {
  console.error('[CONFIG ERROR] JWT_SECRET must be at least 24 characters long.');
  process.exit(1);
}

export const env = {
  port: Number(process.env.PORT) || 5050,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  mongodbUri: process.env.MONGODB_URI.trim(),
  jwtSecret: process.env.JWT_SECRET.trim(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5174')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  submitRateLimitMax: Number(process.env.SUBMIT_RATE_LIMIT_MAX) || 20,
  loginRateLimitMax: Number(process.env.LOGIN_RATE_LIMIT_MAX) || 10,
};
