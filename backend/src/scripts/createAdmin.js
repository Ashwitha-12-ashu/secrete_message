import dotenv from 'dotenv';
import readline from 'readline';
import { connectDB, disconnectDB } from '../config/db.js';
import { Admin } from '../models/Admin.js';

dotenv.config();

function ask(rl, promptText) {
  return new Promise((resolve) => rl.question(promptText, resolve));
}

async function run() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('Missing MONGODB_URI in environment or backend/.env');
    process.exit(1);
  }

  let username = (process.env.ADMIN_USERNAME || '').trim().toLowerCase();
  let password = process.env.ADMIN_PASSWORD || '';
  let displayName = (process.env.ADMIN_DISPLAY_NAME || 'Event Organizer').trim();

  if (!username || !password) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    if (!username) {
      username = (await ask(rl, 'Enter admin username: ')).trim().toLowerCase();
    }
    if (!password) {
      password = (await ask(rl, 'Enter admin password (min 8 chars): ')).trim();
    }
    rl.close();
  }

  if (username.length < 3) {
    console.error('Username must be at least 3 characters.');
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('Password must be at least 8 characters.');
    process.exit(1);
  }

  await connectDB(mongoUri);

  const passwordHash = await Admin.hashPassword(password);

  // Enforce single-admin access: remove all other admin accounts so only ONE member can access /admin
  const removed = await Admin.deleteMany({ username: { $ne: username } });
  if (removed.deletedCount > 0) {
    console.log(`[ADMIN] Removed ${removed.deletedCount} previous admin account(s) (single-admin mode).`);
  }

  const existing = await Admin.findOne({ username });

  if (existing) {
    existing.passwordHash = passwordHash;
    existing.displayName = displayName;
    await existing.save();
    console.log(`[ADMIN] Updated sole organizer account: "${username}"`);
  } else {
    await Admin.create({
      username,
      passwordHash,
      displayName,
      role: 'admin',
    });
    console.log(`[ADMIN] Created sole organizer account: "${username}"`);
  }

  const totalAdmins = await Admin.countDocuments();
  console.log(`[ADMIN] Total admin accounts in database: ${totalAdmins}`);

  await disconnectDB();
}

run().catch(async (err) => {
  console.error('[ADMIN SCRIPT ERROR]', err.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
