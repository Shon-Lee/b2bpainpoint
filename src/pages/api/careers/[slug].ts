// src/pages/api/careers/[slug].ts
import connectDB from '../../../lib/mongodb';
import Career from '../../../lib/models/Career';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    await connectDB();

    const { slug } = req.query;
    const career = await Career.findOne({ slug });

    if (!career) {
      return res.status(404).json({ success: false, message: 'Career not found' });
    }

    await Career.findByIdAndUpdate(career._id, { $inc: { popularity: 1 } });

    res.status(200).json({ success: true, data: career });
  } catch (error) {
    console.error('Error fetching career:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
}