import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

// API route handler
async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { slug } = req.body;
  
  if (!slug) {
    return res.status(400).json({ success: false, message: 'Slug is required' });
  }
  
  try {
    // Your logic to map slug to ID
    // This is just an example - replace with your actual implementation
    // In a real app, you'd look this up from your database
    const id = Buffer.from(slug).toString('base64');
    
    return res.status(200).json({
      success: true,
      id
    });
  } catch (error) {
    console.error('Error mapping ID:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

// Wrapper function that checks for premium access
export default async function careerMapIdHandler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Check if user is authenticated
  const session = await getServerSession(req, res, authOptions);
  
  // If not logged in, return error
  if (!session || !session.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  
  // Check if user has premium role
  const isPremium = 
    session.user.role === 'premium1' || 
    session.user.role === 'premium2' || 
    session.user.role === 'admin';
  
  // If not premium, return error
  if (!isPremium) {
    return res.status(403).json({ success: false, message: 'Premium subscription required' });
  }
  
  // User is authenticated and has premium access, proceed with handling the request
  return handler(req, res);
}