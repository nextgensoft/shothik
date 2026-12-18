import { env } from '../config/env.js';
import type { ReportWithRelations } from '../repositories/report.repository.js';

export class NotificationService {
  /**
   * Dispatches instant alerts to admins when a new citizen complaint is filed.
   */
  static async notifyNewReport(report: ReportWithRelations): Promise<void> {
    const upazila = report.upazila?.nameEn || 'Unknown';
    const district = report.upazila?.district?.nameEn || 'Unknown';
    const division = report.upazila?.district?.division?.nameEn || 'Unknown';
    const department = report.department?.nameEn || 'Unknown';
    const deptBn = report.department?.nameBn || '';
    const complaintType = report.complaintType?.nameEn || 'Unknown';
    const preview =
      report.description.length > 200
        ? `${report.description.slice(0, 197)}...`
        : report.description;

    const messageText = `🚨 [SHOTHIK.COM] NEW CIVIC INCIDENT FILED!
━━━━━━━━━━━━━━━━━━━━
📍 Location: ${upazila}, ${district} (${division})
🏢 Sector: ${department} (${deptBn})
📋 Category: ${complaintType}
🆔 Report ID: ${report.id}
📝 Summary:
"${preview}"
━━━━━━━━━━━━━━━━━━━━
⚖️ Review & Moderate:
${env.FRONTEND_URL[0] || 'http://localhost:5200'}/admin`;

    console.log(`\n🔔 [ADMIN NOTIFICATION DISPATCHED]\n${messageText}\n`);

    // 1. Dispatch to Telegram Bot (if configured)
    if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
      try {
        const url = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`;
        await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: env.TELEGRAM_CHAT_ID,
            text: messageText,
          }),
        });
      } catch (err) {
        console.error('Failed to dispatch Telegram admin notification:', err);
      }
    }

    // 2. Dispatch to Generic Admin Webhook (if configured, e.g. Discord, Slack, Zapier)
    if (env.ADMIN_WEBHOOK_URL) {
      try {
        await fetch(env.ADMIN_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            content: messageText,
            reportId: report.id,
            department,
            district,
            upazila,
            createdAt: report.createdAt,
          }),
        });
      } catch (err) {
        console.error('Failed to dispatch Webhook admin notification:', err);
      }
    }
  }
}
