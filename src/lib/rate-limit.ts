import mongoose, { Document, Model } from 'mongoose';

// Define the interface for RateLimit document
interface IRateLimit extends Document {
  key: string;
  count: number;
  expires: Date;
}

// Rate limiter schema
const RateLimitSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    index: true
  },
  count: {
    type: Number,
    required: true,
    default: 1
  },
  expires: {
    type: Date,
    required: true,
    index: true
  }
});

// Add TTL index to automatically expire documents
RateLimitSchema.index({ expires: 1 }, { expireAfterSeconds: 0 });

// Get model with proper typing
const RateLimit: Model<IRateLimit> = mongoose.models.RateLimit as Model<IRateLimit> ||
  mongoose.model<IRateLimit>('RateLimit', RateLimitSchema);

/**
 * Check and apply rate limiting
 * @param key Unique identifier for the rate limit (e.g., "reset:email@example.com")
 * @param maxAttempts Maximum number of attempts allowed in the time window
 * @param windowSeconds Time window in seconds
 * @returns true if rate limited, false otherwise
 */
export async function rateLimit(
  key: string, 
  maxAttempts: number, 
  windowSeconds: number
): Promise<boolean> {
  // Calculate expiration time
  const expires = new Date();
  expires.setSeconds(expires.getSeconds() + windowSeconds);
  
  // Set up filter, update and options separately
  const filter = { key };
  
  const update = { 
    $inc: { count: 1 }, 
    $setOnInsert: { expires } 
  };
  
  const options = { 
    upsert: true, 
    new: true 
  };
  
  // Execute the query with proper typing
  const record = await RateLimit.findOneAndUpdate(
    filter,
    update,
    options
  ).exec();
  
  // Check if rate limit exceeded
  return record.count > maxAttempts;
}