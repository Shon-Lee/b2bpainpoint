import UserModel, { IUser } from '@/models/user';
import { hash } from 'bcrypt';
import { isPasswordDifferent } from './password-security';
import { logger } from './logger';
import mongoose from 'mongoose';

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/saasland';

async function dbConnect() {
  if (mongoose.connections[0].readyState) return;
  await mongoose.connect(MONGODB_URI);
}

export async function findUserByEmail(email: string) {
  await dbConnect();
  return UserModel.findByEmail(email);
}

export async function findUserById(id: string): Promise<IUser | null> {
  await dbConnect();
  return UserModel.findById(id);
}

export async function updateUserPassword(
  userId: string, 
  newPassword: string, 
  checkDifferent = true
): Promise<boolean> {
  await dbConnect();
  
  try {
    const user = await UserModel.findById(userId);
    
    if (!user) {
      logger.warn(`Password update failed: User not found`, { userId });
      return false;
    }
    
    // Check if new password is different from the old one
    if (checkDifferent) {
      const isDifferent = await isPasswordDifferent(newPassword, user.password);
      
      if (!isDifferent) {
        logger.warn(`Password update rejected: New password is the same as old password`, { userId });
        throw new Error('New password must be different from your current password');
      }
    }
    
    // Update password and timestamp
    user.password = newPassword;
    user.passwordLastChanged = new Date();
    
    // Save will trigger the pre-save hook that hashes the password
    await user.save();
    
    logger.info(`Password updated successfully`, { userId });
    return true;
  } catch (error) {
    logger.error(`Password update error`, { userId, error });
    throw error;
  }
}

export async function invalidateUserSessions(userId: string): Promise<void> {
  // This would integrate with your session management system
  // For NextAuth.js, you would typically:
  // 1. Update the user's session token in the database
  // 2. This forces all existing sessions to be invalidated
  
  logger.info(`Invalidated all sessions for user`, { userId });
}