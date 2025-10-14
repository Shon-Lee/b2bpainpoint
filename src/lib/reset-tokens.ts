import mongoose, { Document, Model } from 'mongoose';
import crypto from 'crypto';

interface TokenMetadata {
  code?: string;
  email?: string;
  [key: string]: any;
}

// Define token document interface
interface IResetToken extends Document {
  userId: string;
  tokenHash: string;
  code: string;
  email: string;
  expires: Date;
  createdAt: Date;
  attempts: number;
}

// Define ResetToken schema
const ResetTokenSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  // Store only the hash of the token, not the token itself
  tokenHash: {
    type: String,
    required: true,
    index: true
  },
  // Store verification code
  code: {
    type: String,
    required: true
  },
  // Store email for verification
  email: {
    type: String,
    required: true
  },
  expires: {
    type: Date,
    required: true,
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  // Track usage attempts for security auditing
  attempts: {
    type: Number,
    default: 0
  }
});

// Add TTL index to automatically expire documents
ResetTokenSchema.index({ expires: 1 }, { expireAfterSeconds: 0 });

// Get model with proper typing
const ResetToken: Model<IResetToken> = mongoose.models.ResetToken as Model<IResetToken> || 
  mongoose.model<IResetToken>('ResetToken', ResetTokenSchema);

// Generate a secure random token
export function createResetToken(): string {
  // Use 32 bytes (256 bits) of randomness for strong security
  return crypto.randomBytes(32).toString('hex');
}

// Hash a token for storage
function hashToken(token: string): string {
  return crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');
}

// Store token in the database (hashed, not plaintext)
export async function storeResetToken(
  userId: string, 
  token: string, 
  metadata: TokenMetadata = {}
): Promise<void> {
  // Hash token before storage
  const tokenHash = hashToken(token);
  
  // Delete any existing tokens for this user
  await ResetToken.deleteMany({ userId }).exec();
  
  // Create a new token that expires in 8 hours (reduced from 24)
  const expires = new Date();
  expires.setHours(expires.getHours() + 8);
  
  // Fix: Create new document instance and save it
  const resetToken = new ResetToken({
    userId,
    tokenHash,
    code: metadata.code || '',
    email: metadata.email || '',
    expires,
  });
  
  await resetToken.save();
}

// Verify code is valid and get token
export async function verifyResetCode(
  code: string, 
  ipAddress: string
): Promise<{ userId: string; token: string; email: string } | null> {
  // Find token by code - fix the findOneAndUpdate call
  const filter = {
    code,
    expires: { $gt: new Date() }
  };
  
  const update = { $inc: { attempts: 1 } };
  const options = { new: true };
  
  // Fix: Execute the query with .exec()
  const resetToken = await ResetToken.findOneAndUpdate(filter, update, options).exec();
  
  if (!resetToken || resetToken.attempts > 5) {
    if (resetToken?.attempts > 5) {
      await ResetToken.deleteOne({ _id: resetToken._id }).exec();
    }
    return null;
  }
  
  return { 
    userId: resetToken.userId, 
    token: resetToken.tokenHash,
    email: resetToken.email
  };
}

// Verify if a token is valid
export async function verifyResetToken(
  token: string, 
  ipAddress: string
): Promise<string | null> {
  // Hash the provided token to compare with stored hash
  const tokenHash = hashToken(token);
  
  // Fix: Split into filter, update, options and exec()
  const filter = {
    tokenHash,
    expires: { $gt: new Date() }
  };
  
  const update = { $inc: { attempts: 1 } };
  const options = { new: true };
  
  const resetToken = await ResetToken.findOneAndUpdate(filter, update, options).exec();
  
  if (!resetToken || resetToken.attempts > 5) {
    if (resetToken?.attempts > 5) {
      await ResetToken.deleteOne({ _id: resetToken._id }).exec();
    }
    return null;
  }
  
  return resetToken.userId;
}

// Delete token after use
export async function deleteResetToken(token: string): Promise<void> {
  const tokenHash = hashToken(token);
  await ResetToken.deleteOne({ tokenHash }).exec();
}
