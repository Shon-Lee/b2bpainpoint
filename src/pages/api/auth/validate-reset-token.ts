import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyResetToken } from '@/lib/reset-tokens';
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
    const { token } = req.body;
    // Get IP address from request
    const ipAddress = req.headers['x-forwarded-for']?.toString() || req.socket.remoteAddress || 'unknown';

    if (!token) {
      return res.status(400).json({ message: 'Token is required' });
    }

    // Pass both token and ipAddress to verifyResetToken
    const userId = await verifyResetToken(token, ipAddress);

    if (!userId) {
      logger.warn('Invalid token validation attempt', { ipAddress });
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    res.status(200).json({ valid: true });
  } catch (error: any) {
    logger.error('Token validation error', { error: error.message });
    res.status(500).json({ message: 'Failed to validate token' });
  }
}