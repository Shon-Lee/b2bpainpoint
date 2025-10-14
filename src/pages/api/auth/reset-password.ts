import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyResetToken, deleteResetToken } from '@/lib/reset-tokens';
import { findUserByEmail, updateUserPassword, invalidateUserSessions } from '@/lib/user-service';
import { validatePasswordStrength } from '@/lib/password-security';
import { sendPasswordChangedEmail } from '@/lib/email';
import { rateLimit } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Set security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Content-Security-Policy', "default-src 'self'");
  
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { password, email, resetToken } = req.body;
    const ipAddress = req.headers['x-forwarded-for']?.toString() || req.socket.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';

    if (!password || !resetToken || !email) {
      return res.status(400).json({ message: 'Password, email and reset token are required' });
    }
    
    // Apply IP-based rate limiting (5 attempts per hour)
    const rateLimitKey = `reset_password:${ipAddress}`;
    const rateLimited = await rateLimit(rateLimitKey, 5, 60 * 60);
    
    if (rateLimited) {
      logger.warn('Rate limit exceeded for password reset', { ipAddress });
      return res.status(429).json({ message: 'Too many attempts. Please try again later.' });
    }

    // Find user by email
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Validate password strength
    const passwordCheck = validatePasswordStrength(password, email);
    if (!passwordCheck.valid) {
      return res.status(400).json({ message: passwordCheck.message });
    }
    
    // Verify the token
    const userId = await verifyResetToken(resetToken, ipAddress);
    if (!userId || userId !== user.id) {
      logger.warn('Invalid reset token', { userId: user.id });
      return res.status(400).json({ message: 'Invalid or expired token' });
    }
    
    // Update the password
    await updateUserPassword(userId, password, true);
    
    // Delete the used token
    await deleteResetToken(resetToken);
    
    // Invalidate all existing sessions
    await invalidateUserSessions(userId);
    
    // Send confirmation email
    await sendPasswordChangedEmail(user.email, {
      ipAddress,
      userAgent,
      timestamp: new Date()
    });
    
    logger.info('Password reset successful', { userId });
    res.status(200).json({ success: true, message: 'Password reset successful' });
  } catch (error: any) {
    logger.error('Password reset error', { error: error.message });
    res.status(500).json({ message: error.message || 'Failed to reset password' });
  }
}

// Configure API to use sessions
export const config = {
  api: {
    bodyParser: true,
    externalResolver: true,
  },
}
