import connectDB from '../../../lib/mongodb';
import Career from '../../../lib/models/Career';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await connectDB();
    
    // Build query based on category filter
    const query: any = {};
    if (req.query.category) {
      query.category = req.query.category;
    }
    
    // Count total matching documents
    const count = await Career.countDocuments(query);
    
    if (count === 0) {
      return res.status(404).json({ 
        success: false, 
        message: query.category 
          ? `No careers found in category: ${query.category}` 
          : 'No careers found' 
      });
    }
    
    // Generate random index
    const random = Math.floor(Math.random() * count);
    
    // Skip to the random document
    const randomCareer = await Career.findOne(query).skip(random);
    
    if (!randomCareer) {
      return res.status(404).json({ success: false, message: 'Career not found' });
    }
    
    // Increment view count for this career
    await Career.findByIdAndUpdate(randomCareer._id, { $inc: { popularity: 1 } });

    // Return the random career
    return res.status(200).json({
      success: true,
      data: randomCareer
    });
    
  } catch (error) {
    console.error('Error fetching random career:', error);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
}