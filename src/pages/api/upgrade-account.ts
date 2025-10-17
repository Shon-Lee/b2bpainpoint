import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import mongoose from 'mongoose';
import { authOptions } from './auth/[...nextauth]';
import connectDB from '@/lib/mongodb';
import User from '@/models/user';
import { debugLog } from '@/lib/debug-logger';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    if (req.method !== 'POST') {
      await debugLog('upgrade-account: invalid method', { method: req.method });
      return res.status(405).json({ success: false, message: 'Method not allowed' });
    }

    const session = await getServerSession(req, res, authOptions);
    if (!session?.user) {
      await debugLog('upgrade-account: missing session', {});
      return res.status(401).json({ success: false, message: 'You must be logged in' });
    }

    const { orderId, plan, paypalEmail } = req.body;
    await debugLog('upgrade-account: incoming request', {
      sessionUser: {
        id: session.user.id,
        email: session.user.email,
        role: (session.user as any).role,
      },
      orderId,
      plan,
      paypalEmail,
    });

    if (!plan || !['premium1', 'premium2'].includes(plan)) {
      await debugLog('upgrade-account: invalid plan', { plan });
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
      await debugLog('upgrade-account: could not build user query', {
        sessionUserId,
        normalizedEmail,
      });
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

    const updateResult = await User.updateOne(
      userQuery,
      {
        $set: updateData,
        $push: { paymentHistory: paymentHistoryEntry }
      }
    );

    await debugLog('upgrade-account: write result', {
      userQuery,
      acknowledged: updateResult.acknowledged,
      matchedCount: updateResult.matchedCount,
      modifiedCount: updateResult.modifiedCount,
    });

    if (!updateResult.matchedCount) {
      await debugLog('upgrade-account: user not found', { userQuery });
      return res.status(404).json({
        success: false,
        message: 'User not found while upgrading account',
      });
    }

    const updatedUser = await User.findOne(userQuery).lean();

    if (!updatedUser) {
      await debugLog('upgrade-account: unable to load user after update', { userQuery });
      return res.status(500).json({
        success: false,
        message: 'Failed to load user after upgrade',
      });
    }

    await debugLog('upgrade-account: user updated', {
      email: updatedUser?.email,
      newRole: updatedUser?.role,
      updateStatus: updatedUser?.role === plan ? 'success' : 'failed',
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
    await debugLog('upgrade-account: error', {
      error: error instanceof Error ? error.stack ?? error.message : String(error),
    });
    console.error('Error upgrading account:', error);
    return res.status(500).json({ success: false, message: 'Server error during upgrade' });
  }
}
