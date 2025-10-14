import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/saasland';

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const globalAny = global as any;
if (!globalAny._mongooseCache) globalAny._mongooseCache = { conn: null, promise: null } as Cache;
const cached: Cache = globalAny._mongooseCache;

export async function dbConnect() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
