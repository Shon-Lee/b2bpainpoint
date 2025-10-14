import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

export async function withPremiumGuard(
  req: NextApiRequest,
  res: NextApiResponse,
  handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>
) {
  const session = await getServerSession(req, res, authOptions);
  
  // Check if user is logged in
  if (!session || !session.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  // Check if user has premium access
  const isPremium = 
    session.user.role === 'premium1' || 
    session.user.role === 'premium2' || 
    session.user.role === 'admin';
  
  if (!isPremium) {
    return res.status(403).json({ error: 'Premium subscription required' });
  }
  
  // User is premium, proceed with the handler
  return handler(req, res);
}