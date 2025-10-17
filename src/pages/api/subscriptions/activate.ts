import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { MongoClient, ObjectId } from 'mongodb';
import { logger } from '@/lib/logger';
import { debugLog } from '@/lib/debug-logger';
import { authOptions } from '../auth/[...nextauth]';

// MongoDB connection
const uri = process.env.MONGODB_URI!;
const dbName = process.env.MONGODB_DB!;

let cachedClient: MongoClient | null = null;

async function connectToDatabase() {
  if (cachedClient) {
    return cachedClient;
  }

  const client = new MongoClient(uri);
  await client.connect();
  cachedClient = client;
  return client;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Set security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Content-Security-Policy', "default-src 'self'");

  // Only allow POST method
  if (req.method !== 'POST') {
    await debugLog('subscriptions/activate: invalid method', { method: req.method });
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Use getServerSession instead of getSession
    const session = await getServerSession(req, res, authOptions);
    if (!session || !session.user?.id) {
      await debugLog('subscriptions/activate: missing session', {});
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { userId, planId, orderId, paymentDetails } = req.body;
    await debugLog('subscriptions/activate: incoming request', {
      sessionUserId: session.user.id,
      sessionEmail: session.user.email,
      userId,
      planId,
      orderId,
    });

    // Validate request body
    if (!userId || !planId || !orderId || !paymentDetails) {
      await debugLog('subscriptions/activate: missing fields', {
        hasUserId: Boolean(userId),
        hasPlanId: Boolean(planId),
        hasOrderId: Boolean(orderId),
        hasPaymentDetails: Boolean(paymentDetails),
      });
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Ensure the authenticated user matches the requested userId
    if (session.user.id !== userId) {
      logger.warn('User tried to activate subscription for another user', {
        sessionUserId: session.user.id,
        requestedUserId: userId,
      });
      await debugLog('subscriptions/activate: user mismatch', {
        sessionUserId: session.user.id,
        requestedUserId: userId,
      });
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Validate plan ID
    if (!['premium1', 'premium2'].includes(planId)) {
      await debugLog('subscriptions/activate: invalid plan', { planId });
      return res.status(400).json({ message: 'Invalid plan ID' });
    }

    // Update user's role based on the plan
    const role = planId === 'premium1' ? 'premium1' : 'premium2';
    
    // Connect to MongoDB
    const client = await connectToDatabase();
    const db = client.db(dbName);
    
    // Record the purchase
    const purchaseResult = await db.collection('purchases').insertOne({
      userId,
      planId,
      amount: planId === 'premium1' ? 69 : 99,
      orderId,
      paymentDetails: JSON.stringify(paymentDetails),
      createdAt: new Date()
    });

    // Convert string ID to ObjectId if needed
    let userIdForQuery = userId;
    if (ObjectId.isValid(userId)) {
      userIdForQuery = new ObjectId(userId);
    }

    // Update user's role
    const updateResult = await db.collection('users').updateOne(
      { _id: userIdForQuery },
      { $set: { role } }
    );
    await debugLog('subscriptions/activate: update result', {
      userIdForQuery,
      matchedCount: updateResult.matchedCount,
      modifiedCount: updateResult.modifiedCount,
    });

    logger.info('Subscription activated', {
      userId,
      planId,
      purchaseId: purchaseResult.insertedId.toString(),
    });

    return res.status(200).json({
      success: true,
      purchase: {
        id: purchaseResult.insertedId.toString(),
        planId,
      },
    });
  } catch (error: any) {
    await debugLog('subscriptions/activate: error', {
      error: error?.stack ?? error?.message ?? String(error),
    });
    logger.error('Subscription activation error', { error: error.message });
    return res.status(500).json({ message: 'Failed to activate subscription' });
  }
}
