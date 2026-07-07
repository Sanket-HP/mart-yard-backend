import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private resendClient: Resend | null = null;

  constructor() {
    const apiKey = process.env.RESEND_API_KEY;
    if (apiKey) {
      this.resendClient = new Resend(apiKey);
      this.logger.log('Resend Email service successfully configured.');
    } else {
      this.logger.warn('RESEND_API_KEY missing. Transactional emails will output to system console.');
    }
  }

  async sendMail(to: string, subject: string, html: string): Promise<boolean> {
    if (!this.resendClient) {
      this.logger.log(`
======================================
 SIMULATED EMAIL TRANSACTION
 To: ${to}
 Subject: ${subject}
 Content:
 ${html}
======================================`);
      return true;
    }

    try {
      const response = await this.resendClient.emails.send({
        from: 'Martyard Verification <onboarding@resend.dev>',
        to,
        subject,
        html,
      });
      if (response.error) {
        this.logger.error('Resend API dispatch error:', response.error);
        return false;
      }
      return true;
    } catch (err) {
      this.logger.error('Failed to dispatch email via Resend SDK:', err);
      return false;
    }
  }

  async sendOtpEmail(to: string, otpCode: string, name: string): Promise<boolean> {
    const subject = `${otpCode} is your Martyard verification code`;
    const html = `
      <div style="font-family: sans-serif; padding: 20px; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; rounded: 12px;">
        <h2 style="color: #6366f1;">Martyard – Verify Your Email</h2>
        <p>Hello ${name},</p>
        <p>Thank you for registering on Martyard. To complete your account activation, please use the following One-Time Password (OTP):</p>
        <div style="font-size: 32px; font-weight: bold; color: #4f46e5; text-align: center; padding: 15px; background-color: #f5f3ff; border-radius: 8px; margin: 20px 0; letter-spacing: 4px;">
          ${otpCode}
        </div>
        <p style="color: #64748b; font-size: 12px;">This code is valid for 10 minutes. Please do not share this OTP with anyone.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="color: #94a3b8; font-size: 10px;">If you did not request this email, you can safely ignore it.</p>
      </div>
    `;
    return this.sendMail(to, subject, html);
  }

  async sendResetPasswordEmail(to: string, otpCode: string, name: string): Promise<boolean> {
    const subject = `Reset your Martyard password`;
    const html = `
      <div style="font-family: sans-serif; padding: 20px; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; rounded: 12px;">
        <h2 style="color: #e11d48;">Martyard – Password Reset Request</h2>
        <p>Hello ${name},</p>
        <p>We received a request to reset your password. Use the following OTP code to confirm your identity and choose a new password:</p>
        <div style="font-size: 32px; font-weight: bold; color: #be123c; text-align: center; padding: 15px; background-color: #fff1f2; border-radius: 8px; margin: 20px 0; letter-spacing: 4px;">
          ${otpCode}
        </div>
        <p style="color: #64748b; font-size: 12px;">This reset code is valid for 10 minutes.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="color: #94a3b8; font-size: 10px;">If you did not request a password reset, you should change your password immediately to protect your account.</p>
      </div>
    `;
    return this.sendMail(to, subject, html);
  }
}
