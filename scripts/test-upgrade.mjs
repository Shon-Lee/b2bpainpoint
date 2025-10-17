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
const plan = process.argv[3] ?? 'premium1';

if (!email) {
  console.error('Usage: node scripts/test-upgrade.mjs <email> [plan]');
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
  const query = { email: email.toLowerCase() };
  const update = {
    $set: {
      role: plan,
      premiumSince: new Date(),
      planType: 'lifetime',
    },
    $push: {
      paymentHistory: {
        orderId: 'test-order',
        plan,
        planType: 'lifetime',
        amount: plan === 'premium1' ? 69 : 99,
        date: new Date(),
      },
    },
  };

  const result = await db.collection('users').findOneAndUpdate(
    query,
    update,
    { returnDocument: 'after' },
  );

  console.log('Raw result:', result);
  console.log('Value:', result?.value ? JSON.stringify(result.value, null, 2) : null);
} catch (err) {
  console.error('Error updating user:', err);
} finally {
  await mongoose.disconnect();
}
