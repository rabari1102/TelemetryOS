import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { TelemetryAlertEvent } from '@telemetryos/shared-contracts';
import { signWebhookPayload } from '@telemetryos/shared-auth';

@Injectable()
export class WebhookChannel {
  private readonly logger = new Logger(WebhookChannel.name);

  async send(alert: TelemetryAlertEvent, webhookUrl: string, secret: string): Promise<void> {
    const payload = JSON.stringify(alert);
    const signature = signWebhookPayload(payload, secret);
    try {
      await axios.post(webhookUrl, alert, {
        headers: {
          'Content-Type': 'application/json',
          'X-TelemetryOS-Signature': signature,
          'X-TelemetryOS-Alert-ID': alert.alertId,
        },
        timeout: 10000,
      });
      this.logger.log(`Webhook delivered to ${webhookUrl}`);
    } catch (err) {
      this.logger.error(`Webhook delivery failed to ${webhookUrl}:`, err.message);
      throw err; // BullMQ will retry
    }
  }
}
