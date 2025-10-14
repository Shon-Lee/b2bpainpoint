import type { NextApiRequest, NextApiResponse } from 'next';
import { withPremiumGuard } from '@/lib/premium-guard';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // This code only runs if the user is authenticated and has premium access
  
  // Your dashboard API logic here
  res.status(200).json({
    success: true,
    data: {
      // Dashboard data
    }
  });
}

export default function dashboardDataHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return withPremiumGuard(req, res, handler);
}