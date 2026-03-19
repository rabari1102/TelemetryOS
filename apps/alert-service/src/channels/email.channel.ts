import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { TelemetryAlertEvent } from '@telemetryos/shared-contracts';

@Injectable()
export class EmailChannel {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailChannel.name);

  constructor(private config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: config.get('SMTP_HOST', 'smtp.gmail.com'),
      port: config.get<number>('SMTP_PORT', 587),
      auth: { user: config.get('SMTP_USER'), pass: config.get('SMTP_PASS') },
    });
  }

  async send(alert: TelemetryAlertEvent, recipients: string[]): Promise<void> {
    if (!recipients?.length) return;
    const severityEmoji = { info: 'ℹ️', warning: '⚠️', critical: '🚨' }[alert.severity] || '⚠️';
    await this.transporter.sendMail({
      from: '"TelemetryOS Alerts" <noreply@telemetryos.io>',
      to: recipients.join(','),
      subject: `${severityEmoji} [${alert.severity.toUpperCase()}] ${alert.message}`,
      html: `<h2>${severityEmoji} TelemetryOS Alert</h2>
             <p><strong>Device:</strong> ${alert.deviceId}</p>
             <p><strong>Metric:</strong> ${alert.metric}</p>
             <p><strong>Value:</strong> ${alert.triggeredValue}</p>
             <p><strong>Threshold:</strong> ${alert.operator} ${alert.threshold}</p>
             <p><strong>Severity:</strong> ${alert.severity}</p>
             <p><strong>Time:</strong> ${new Date(alert.triggeredAt).toISOString()}</p>`,
    });
    this.logger.log(`Email alert sent to ${recipients.length} recipient(s)`);
  }
}
