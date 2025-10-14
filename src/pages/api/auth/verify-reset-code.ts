import type { NextApiRequest, NextApiResponse } from 'next';
import { rateLimit } from '@/lib/rate-limit';
import { verifyResetCode } from '@/lib/reset-tokens';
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
    const { code } = req.body;
    const ipAddress = req.headers['x-forwarded-for']?.toString() || req.socket.remoteAddress || 'unknown';

    if (!code) {
      return res.status(400).json({ message: 'Code is required' });
    }
    
    // Apply IP-based rate limiting (10 attempts per hour)
    const rateLimitKey = `verify_reset_code:${ipAddress}`;
    const rateLimited = await rateLimit(rateLimitKey, 10, 60 * 60);
    
    if (rateLimited) {
      logger.warn('Rate limit exceeded for code verification', { ipAddress });
      return res.status(429).json({ 
        message: 'Too many attempts. Please try again later.'
      });
    }
    
    // Check if code is valid
    const result = await verifyResetCode(code, ipAddress);
    
    if (!result) {
      logger.warn('Invalid reset code attempt', { ipAddress });
      return res.status(400).json({ message: 'Invalid or expired code' });
    }
    
    // Return minimal information needed for the next step
    res.status(200).json({ 
      valid: true,
      email: result.email,
      resetToken: result.token // Safe to return since this is the hash, not the original token
    });
  } catch (error: any) {
    logger.error('Code verification error', { error: error.message });
    res.status(500).json({ message: 'Failed to verify code' });
  }
}

// Configure API to use sessions
export const config = {
  api: {
    bodyParser: true,
    externalResolver: true,
  },
}