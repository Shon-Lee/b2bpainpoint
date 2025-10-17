import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import mongoose from 'mongoose';

function loadEnv() {
  const envPath = resolve(process.cwd(), '.env');
  try {
    const contents = readFileSync(envPath, 'utf8');
    contents.split(/\r?\n/).forEach((line) => {
      const match = line.match(/^\s*([^#=]+?)\s*=\s*(.*)\s*$/);
      if (match) {
        const [, key, value] = match;
        if (!process.env[key]) {
          process.env[key] = value;
        }
      }
    });
  } catch {
    // ignore
  }
}

loadEnv();

const email = process.argv[2];

if (!email) {
  console.error('Usage: node scripts/reset-user.mjs <email>');
  process.exit(1);
}

const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error('MONGODB_URI missing');
  process.exit(1);
}

try {
  await mongoose.connect(uri, { bufferCommands: false });
  const db = mongoose.connection.db;
  const result = await db.collection('users').findOneAndUpdate(
    { email: email.toLowerCase() },
    {
      $set: {
        role: 'user',
        paymentHistory: [],
      },
      $unset: {
        premiumSince: '',
        planType: '',
      },
    },
    { returnDocument: 'after' },
  );

  console.log('Reset result:', result);
} catch (err) {
  console.error('Error resetting user:', err);
} finally {
  await mongoose.disconnect();
}
