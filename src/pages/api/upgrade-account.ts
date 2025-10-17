import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import mongoose from 'mongoose';
import { authOptions } from './auth/[...nextauth]';
import connectDB from '@/lib/mongodb';
import User from '@/models/user';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    if (req.method !== 'POST') {
      return res.status(405).json({ success: false, message: 'Method not allowed' });
    }

    const session = await getServerSession(req, res, authOptions);
    if (!session?.user) {
      return res.status(401).json({ success: false, message: 'You must be logged in' });
    }

    const { orderId, plan, paypalEmail } = req.body;
    if (!plan || !['premium1', 'premium2'].includes(plan)) {
      return res.status(400).json({ success: false, message: 'Invalid plan selection' });
    }

    await connectDB();

    const sessionUserId = session.user.id;
    const normalizedEmail = session.user.email?.toLowerCase();
    let userQuery: Record<string, any> | null = null;

    if (sessionUserId && mongoose.Types.ObjectId.isValid(sessionUserId)) {
      userQuery = { _id: new mongoose.Types.ObjectId(sessionUserId) };
    } else if (normalizedEmail) {
      userQuery = { email: normalizedEmail };
    }

    if (!userQuery) {
      return res.status(400).json({ success: false, message: 'Unable to determine user identity for upgrade' });
    }

    const updateData = {
      role: plan,
      premiumSince: new Date(),
      planType: 'lifetime'
    };

    const paymentHistoryEntry = {
      orderId: orderId || 'direct-upgrade',
      plan,
      planType: 'lifetime',
      amount: plan === 'premium1' ? 69 : 99,
      date: new Date(),
      paypalEmail: paypalEmail || session.user.email
    };

    const updatedUser = await User.findOneAndUpdate(
      userQuery,
      {
        $set: updateData,
        $push: { paymentHistory: paymentHistoryEntry }
      },
      { new: true }
    ).lean();

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found while upgrading account',
      });
    }

    console.log('User updated successfully:', {
      email: updatedUser.email,
      newRole: updatedUser.role,
      updateStatus: updatedUser.role === plan ? 'success' : 'failed'
    });

    return res.status(200).json({
      success: true,
      message: 'Account upgraded successfully',
      user: {
        email: updatedUser.email,
        role: updatedUser.role
      }
    });
  } catch (error) {
    console.error('Error upgrading account:', error);
    return res.status(500).json({ success: false, message: 'Server error during upgrade' });
  }
}
