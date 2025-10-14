import type { NextApiRequest, NextApiResponse } from 'next';
import { findUserByEmail } from '@/lib/user-service';
import { createResetToken, storeResetToken } from '@/lib/reset-tokens';
import { sendPasswordResetEmail } from '@/lib/email';
import { rateLimit } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';

// Generate a 6-digit code for email (easier to type than hex token)
function generateResetCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Wait a consistent time even when user not found to prevent timing attacks
async function consistentTimeDelay(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 500));
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Set security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Content-Security-Policy', "default-src 'self'");
  
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { email } = req.body;
    const ipAddress = req.headers['x-forwarded-for']?.toString() || req.socket.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    
    // Apply IP-based rate limiting (5 requests per hour)
    const rateLimitKey = `forgot_password:${ipAddress}`;
    const rateLimited = await rateLimit(rateLimitKey, 5, 60 * 60);
    
    if (rateLimited) {
      logger.warn('Rate limit exceeded for password reset', { ipAddress, email });
      return res.status(429).json({ 
        message: 'Too many requests. Please try again later.' 
      });
    }
    
    // Find user by email
    const user = await findUserByEmail(email);
    
    // Generate a reset code for email and the actual token for the system
    const resetCode = generateResetCode();
    const resetToken = createResetToken();

    if (!user) {
      // Still wait a consistent time to prevent timing attacks
      await consistentTimeDelay();
      
      logger.info('Password reset requested for non-existent email', { email, ipAddress });
      
      // Return success even when user not found to prevent email enumeration
      return res.status(200).json({ 
        message: 'If a user with that email exists, a reset link has been sent',
        // Include the code in dev environment for testing
        ...(process.env.NODE_ENV === 'development' && { code: resetCode })
      });
    }
    
    // Store the reset token along with email and code
    await storeResetToken(user.id, resetToken, {
      code: resetCode,
      email: user.email
    });
    
    // Send email with reset code
    await sendPasswordResetEmail(user.email, resetCode, {
      ipAddress,
      userAgent,
      timestamp: new Date()
    });
    
    logger.info('Password reset email sent', { userId: user.id });
    
    res.status(200).json({ 
      message: 'Reset code sent to your email',
      // Include the code in dev environment for testing
      ...(process.env.NODE_ENV === 'development' && { code: resetCode })
    });
  } catch (error: any) {
    logger.error('Password reset error', { error: error.message });
    res.status(500).json({ message: 'Failed to process password reset request' });
  }
}

export const config = {
  api: {
    bodyParser: true
  }
}