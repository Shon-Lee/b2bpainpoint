import connectDB from '@/lib/mongodb';
import Career from '../../../lib/models/Career';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    await connectDB();
    
    // Get all unique categories
    const categories = await Career.distinct('category');
    
    // Sort categories alphabetically
    const sortedCategories = categories.sort();
    
    res.status(200).json({
      success: true,
      data: {
        categories: sortedCategories
      }
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
}