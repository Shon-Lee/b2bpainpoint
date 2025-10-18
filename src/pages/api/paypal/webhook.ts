import type { NextApiRequest, NextApiResponse } from 'next';
import mongoose from 'mongoose';
import connectDB from '@/lib/mongodb';
import User from '@/models/user';
import { logger } from '@/lib/logger';

type PayPalWebhookEvent = {
  id?: string;
  event_type?: string;
  summary?: string;
  resource?: any;
};

type ParsedCustomId = {
  userId?: string;
  planId?: 'premium1' | 'premium2';
};

const allowedPlans = new Set(['premium1', 'premium2']);

function parseCustomId(raw?: string | null): ParsedCustomId {
  if (!raw) {
    return {};
  }

  try {
    // Prefer JSON payload if available
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      const planId = allowedPlans.has(parsed.planId) ? parsed.planId : undefined;
      return {
        userId: typeof parsed.userId === 'string' ? parsed.userId : undefined,
        planId: planId as ParsedCustomId['planId'],
      };
    }
  } catch (_error) {
    // fall through to colon-delimited parsing
  }

  const [userId, planIdCandidate] = raw.split(':');
  const planId = allowedPlans.has(planIdCandidate) ? (planIdCandidate as ParsedCustomId['planId']) : undefined;

  return {
    userId: userId?.trim() || undefined,
    planId,
  };
}

function extractPurchaseMetadata(event: PayPalWebhookEvent): ParsedCustomId {
  const resource = event.resource ?? {};
  const purchaseUnits = Array.isArray(resource.purchase_units) ? resource.purchase_units : [];

  const customId =
    resource.custom_id ??
    resource.customId ??
    purchaseUnits[0]?.custom_id ??
    purchaseUnits[0]?.customId ??
    purchaseUnits[0]?.reference_id ??
    null;

  return parseCustomId(typeof customId === 'string' ? customId : null);
}

function deriveAmount(planId?: 'premium1' | 'premium2', resource?: any): number | undefined {
  if (resource?.amount?.value) {
    const value = Number(resource.amount.value);
    if (!Number.isNaN(value)) {
      return value;
    }
  }

  if (planId === 'premium1') {
    return 69;
  }
  if (planId === 'premium2') {
    return 99;
  }
  return undefined;
}

function normalizePaypalEmail(resource?: any): string | undefined {
  const email =
    resource?.payer?.email_address ??
    resource?.payer?.emailAddress ??
    resource?.payer?.payer_info?.email ??
    resource?.supplementary_data?.related_ids?.payer_email ??
    null;

  if (typeof email === 'string') {
    return email.toLowerCase();
  }
  return undefined;
}

async function upgradeUserRole({
  userId,
  planId,
  orderId,
  amount,
  paypalEmail,
}: {
  userId?: string;
  planId: 'premium1' | 'premium2';
  orderId?: string;
  amount?: number;
  paypalEmail?: string;
}) {
  await connectDB();

  let query: Record<string, any> | null = null;

  if (userId && mongoose.Types.ObjectId.isValid(userId)) {
    query = { _id: new mongoose.Types.ObjectId(userId) };
  } else if (paypalEmail) {
    query = { email: paypalEmail };
  }

  if (!query) {
    logger.warn('PayPal webhook: unable to resolve user identity', { userId, paypalEmail });
    return;
  }

  const user = await User.findOne(query);

  if (!user) {
    logger.warn('PayPal webhook: user not found', { query });
    return;
  }

  if (orderId && Array.isArray(user.paymentHistory)) {
    const alreadyProcessed = user.paymentHistory.some((entry) => entry?.orderId === orderId);
    if (alreadyProcessed) {
      logger.info('PayPal webhook: order already processed, skipping duplicate upgrade', {
        userId: user._id?.toString?.(),
        orderId,
      });
      return;
    }
  }

  const updateData = {
    role: planId,
    premiumSince: new Date(),
    planType: 'lifetime',
  };

  const paymentHistoryEntry = {
    orderId: orderId ?? 'paypal-webhook',
    plan: planId,
    planType: 'lifetime',
    amount: amount ?? (planId === 'premium1' ? 69 : 99),
    date: new Date(),
    paypalEmail,
  };

  user.set(updateData);
  user.paymentHistory = Array.isArray(user.paymentHistory)
    ? [...user.paymentHistory, paymentHistoryEntry]
    : [paymentHistoryEntry];

  await user.save();

  const updatedUser = user.toObject();

  if (!updatedUser) {
    logger.error('PayPal webhook: failed to load user after upgrade', { query });
    return;
  }

  logger.info('PayPal webhook: user upgraded successfully', {
    userId: updatedUser._id?.toString?.(),
    email: updatedUser.email,
    role: updatedUser.role,
  });
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    return res.status(200).json({
      success: true,
      message: 'PayPal webhook endpoint is ready to receive POST events.',
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const event = req.body as PayPalWebhookEvent;

  logger.info('PayPal webhook received', {
    eventId: event.id,
    eventType: event.event_type,
    summary: event.summary,
  });

  try {
    const { userId, planId } = extractPurchaseMetadata(event);
    const paypalEmail = normalizePaypalEmail(event.resource);
    const orderId =
      event.resource?.supplementary_data?.related_ids?.order_id ??
      event.resource?.id ??
      event.id ??
      undefined;

    if (!planId) {
      logger.warn('PayPal webhook: missing or unsupported plan identifier', {
        eventId: event.id,
        eventType: event.event_type,
      });
      return res.status(200).json({ success: true, message: 'Webhook received (plan unknown)' });
    }

    await upgradeUserRole({
      userId,
      planId,
      orderId,
      amount: deriveAmount(planId, event.resource),
      paypalEmail,
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    logger.error('PayPal webhook processing error', { error });
    return res.status(500).json({ success: false, message: 'Webhook processing error' });
  }
}
