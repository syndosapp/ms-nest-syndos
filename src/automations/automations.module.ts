import { Module } from '@nestjs/common';
import { JobsModule } from './jobs/jobs.module';
import { WebhookModule } from './webhook/webhook.module';
import { ZapiModule } from './zapi/zapi.module';

@Module({
  imports: [ZapiModule, WebhookModule, JobsModule],
})
export class AutomationsModule {}
