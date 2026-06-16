import { Module } from '@nestjs/common';
import { JobsModule } from './jobs/jobs.module';
import { WhatsAppSenderModule } from './shared/whatsapp-sender.module';
import { WebhookModule } from './webhook/webhook.module';

@Module({
  imports: [WhatsAppSenderModule.forRoot(), WebhookModule, JobsModule],
})
export class AutomationsModule {}
