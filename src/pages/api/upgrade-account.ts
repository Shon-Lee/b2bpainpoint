import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { ObjectId } from 'mongodb';
import { authOptions } from './auth/[...nextauth]';
import { clientPromise } from '@/lib/mongodb';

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

    const sessionUserId = session.user.id;
    const normalizedEmail = session.user.email?.toLowerCase();
    let userQuery: Record<string, any> | null = null;

    if (sessionUserId && ObjectId.isValid(sessionUserId)) {
      userQuery = { _id: new ObjectId(sessionUserId) };
    }

    if (!userQuery && normalizedEmail) {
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

    const client = await clientPromise;
    const dbName = process.env.MONGODB_DB || 'saasland';
    const usersCollection = client.db(dbName).collection('users');

    const updateResult = await usersCollection.findOneAndUpdate(
      userQuery,
      {
        $set: updateData,
        $push: { paymentHistory: paymentHistoryEntry },
      },
      { returnDocument: 'after' }
    );

    const updatedUser = updateResult?.value;

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found while upgrading account',
      });
    }

    const normalizedRole =
      updatedUser.role && ['premium1', 'premium2'].includes(updatedUser.role)
        ? updatedUser.role
        : plan;

    return res.status(200).json({
      success: true,
      message: 'Account upgraded successfully',
      user: {
        email: updatedUser.email,
        role: normalizedRole
      }
    });
  } catch (error) {
    console.error('Error upgrading account:', error);
    return res.status(500).json({ success: false, message: 'Server error during upgrade' });
  }
}
