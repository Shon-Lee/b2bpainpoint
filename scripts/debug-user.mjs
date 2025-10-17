import mongoose from 'mongoose';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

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
    // ignore if no .env
  }
}

loadEnv();

const email = process.argv[2];

if (!email) {
  console.error('Usage: node scripts/debug-user.mjs <email>');
  process.exit(1);
}

const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error('MONGODB_URI is not defined');
  process.exit(1);
}

try {
  await mongoose.connect(uri, { bufferCommands: false });
  const db = mongoose.connection.db;
  const user = await db.collection('users').findOne({ email: email.toLowerCase() });

  if (!user) {
    console.log(`No user found for email ${email}`);
  } else {
    console.log(JSON.stringify(user, null, 2));
  }
} catch (err) {
  console.error('Error reading user:', err);
} finally {
  await mongoose.disconnect();
}
