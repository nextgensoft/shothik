import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

export class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
      this.transporter = nodemailer.createTransport({
        pool: true,
        maxConnections: 5,
        maxMessages: 100,
        host: env.SMTP_HOST,
        port: env.SMTP_PORT || 587,
        secure: env.SMTP_PORT === 465,
        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
        },
      });
    }
  }

  async sendAdminOtp(email: string, otpCode: string): Promise<boolean> {
    const subject = `🔐 Shothik Admin Verification Code: ${otpCode}`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 32px; background: #0B0F17; color: #F1F5F9; border-radius: 16px; border: 1px solid rgba(255,255,255,0.1);">
        <div style="text-align: center; margin-bottom: 24px;">
          <div style="display: inline-block; width: 48px; height: 48px; line-height: 48px; border-radius: 12px; background: #DC2626; color: #FFFFFF; font-size: 24px; font-weight: bold; font-family: monospace;">স</div>
          <h2 style="margin: 12px 0 4px 0; color: #FFFFFF; font-size: 20px; font-weight: 800;">সঠিক (.com) অ্যাডমিন পোর্টাল</h2>
          <p style="margin: 0; font-size: 13px; color: #94A3B8;">সিকিউর অ্যাডমিন ওটিপি ভেরিফিকেশন কোড</p>
        </div>

        <div style="background: #131929; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
          <p style="margin: 0 0 12px 0; font-size: 13px; color: #94A3B8;">আপনার ৬-সংখ্যার লগইন কোড:</p>
          <div style="font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #EF4444; font-family: monospace; background: #0B0F17; padding: 12px 20px; border-radius: 8px; display: inline-block; border: 1px solid #DC2626/40;">
            ${otpCode}
          </div>
          <p style="margin: 12px 0 0 0; font-size: 11px; color: #64748B;">এই কোডটি আগামী ১০ মিনিট কার্যকর থাকবে।</p>
        </div>

        <p style="font-size: 12px; color: #64748B; line-height: 1.5; margin: 0; text-align: center;">
          আপনি যদি এই লগইনের অনুরোধ না করে থাকেন, তবে এই ইমেইলটি উপেক্ষা করুন।<br>
          Shothik Civic Accountability Platform &bull; Confidential
        </p>
      </div>
    `;

    console.log('\n' + '═'.repeat(60));
    console.log(`🔑 [ADMIN OTP DISPATCH] -> Target: ${email}`);
    console.log(`📩 Verification Code: >>> [ ${otpCode} ] <<< (Valid for 10 min)`);
    console.log('═'.repeat(60) + '\n');

    if (this.transporter) {
      try {
        await this.transporter.sendMail({
          from: env.EMAIL_FROM,
          to: email,
          subject,
          html,
        });
        return true;
      } catch (err) {
        console.error('⚠️ [EmailService] SMTP delivery failed, logged to console instead:', err);
        return false;
      }
    }

    return true;
  }
}

export const emailService = new EmailService();
