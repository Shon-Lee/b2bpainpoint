import nodemailer from 'nodemailer';
import { logger } from '@/lib/logger';

// Configure email transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: Number(process.env.EMAIL_SERVER_PORT),
  secure: Boolean(process.env.EMAIL_SERVER_SECURE === 'true'),
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

interface EmailMetadata {
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
}

export async function sendPasswordResetEmail(
  to: string,
  resetCode: string, // No URL, just the code
  metadata: EmailMetadata
): Promise<void> {
  try {
    const timestamp = metadata.timestamp.toLocaleString();
    
    await transporter.sendMail({
      from: {
        name: process.env.EMAIL_FROM_NAME || 'SaasLand',
        address: process.env.EMAIL_FROM || 'no-reply@saasland.com',
      },
      to,
      subject: "Reset Your SaasLand Password",
      text: [
        `You requested a password reset for your SaasLand account.`,
        ``,
        `Your password reset code: ${resetCode}`,
        ``,
        `Enter this code on the password reset page to create a new password.`,
        ``,
        `This code will expire in 8 hours.`,
        ``,
        `If you didn't request this password reset, please ignore this email or contact support.`,
        ``,
        `Request details:`,
        `- Time: ${timestamp}`,
        metadata.ipAddress ? `- IP Address: ${metadata.ipAddress}` : '',
        metadata.userAgent ? `- Device: ${metadata.userAgent}` : '',
      ].filter(Boolean).join('\n'),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
          <h2 style="color: #4DB33D; margin-top: 0;">Reset Your SaasLand Password</h2>
          
          <p>You requested a password reset for your SaasLand account.</p>
          
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; font-size: 24px; letter-spacing: 3px; text-align: center; margin: 20px 0; font-family: monospace;">
            ${resetCode}
          </div>
          
          <p>Enter this code on the password reset page to create a new password.</p>
          
          <p style="color: #666; font-size: 14px; margin-top: 20px;">
            This code will expire in 8 hours.
          </p>
          
          <p style="color: #666; font-size: 14px;">
            If you didn't request this password reset, please ignore this email or contact support.
          </p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; font-size: 12px; color: #777;">
            <p><strong>Request details:</strong></p>
            <p>Time: ${timestamp}</p>
            ${metadata.ipAddress ? `<p>IP Address: ${metadata.ipAddress}</p>` : ''}
            ${metadata.userAgent ? `<p>Device: ${metadata.userAgent}</p>` : ''}
          </div>
        </div>
      `,
      headers: {
        'X-Priority': '1', // High priority
        'X-MSMail-Priority': 'High'
      }
    });
    
    logger.info(`Password reset email sent to ${to}`);
  } catch (error) {
    logger.error('Failed to send password reset email', { error, email: to });
    throw new Error('Failed to send email');
  }
}

export async function sendPasswordChangedEmail(
  to: string,
  metadata: EmailMetadata
): Promise<void> {
  try {
    const timestamp = metadata.timestamp.toLocaleString();
    
    await transporter.sendMail({
      from: {
        name: process.env.EMAIL_FROM_NAME || 'SaasLand',
        address: process.env.EMAIL_FROM || 'no-reply@saasland.com',
      },
      to,
      subject: "Your SaasLand Password Has Been Changed",
      text: [
        `Your SaasLand account password was changed successfully.`,
        ``,
        `If you did not make this change, please contact support immediately.`,
        ``,
        `Change details:`,
        `- Time: ${timestamp}`,
        metadata.ipAddress ? `- IP Address: ${metadata.ipAddress}` : '',
        metadata.userAgent ? `- Device: ${metadata.userAgent}` : '',
      ].filter(Boolean).join('\n'),
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
          <h2 style="color: #4DB33D; margin-top: 0;">Password Changed Successfully</h2>
          
          <p>Your SaasLand account password was changed successfully.</p>
          
          <p style="color: #d32f2f; font-weight: bold; margin-top: 20px;">
            If you did not make this change, please contact support immediately.
          </p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; font-size: 12px; color: #777;">
            <p><strong>Change details:</strong></p>
            <p>Time: ${timestamp}</p>
            ${metadata.ipAddress ? `<p>IP Address: ${metadata.ipAddress}</p>` : ''}
            ${metadata.userAgent ? `<p>Device: ${metadata.userAgent}</p>` : ''}
          </div>
        </div>
      `,
      headers: {
        'X-Priority': '1', // High priority
        'X-MSMail-Priority': 'High'
      }
    });
    
    logger.info(`Password changed notification email sent to ${to}`);
  } catch (error) {
    logger.error('Failed to send password changed email', { error, email: to });
    // Don't throw here, as this is a notification and should not block the flow
  }
}
