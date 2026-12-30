import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';
import { Admin } from './models/Admin.js';

async function bootstrap() {
  await connectDB(env.mongodbUri);

  // Optional one-time admin count notice (no credentials hardcoded)
  const adminCount = await Admin.countDocuments();
  if (adminCount === 0) {
    console.warn(
      '[AUTH] No organizer admin account found in database. ' +
        'Set ADMIN_USERNAME and ADMIN_PASSWORD in backend/.env and run: npm run seed:admin'
    );
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[SERVER] SECRET BOX API listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`[SERVER] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[BOOTSTRAP ERROR]', err);
  process.exit(1);
});
