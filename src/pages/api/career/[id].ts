import connectDB from '../../../lib/mongodb';
import Career from '../../../lib/models/Career';
import { decodeId } from '../../../lib/career-id';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await connectDB();
    
    const { id } = req.query;
    
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID is required' });
    }
    
    try {
      // Decode the ID
      const decodedId = decodeId(id as string);
      
      // Find career by slug instead of ObjectId
      const career = await Career.findOne({ slug: decodedId });
      
      if (!career) {
        return res.status(404).json({ success: false, message: 'Career not found' });
      }
      
      return res.status(200).json({
        success: true,
        data: career // Return the full career object instead of just the slug
      });
      
    } catch (error) {
      console.error('Error decoding ID:', error);
      return res.status(400).json({ success: false, message: 'Invalid ID format' });
    }
    
  } catch (error) {
    console.error('Error mapping ID to slug:', error);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
}