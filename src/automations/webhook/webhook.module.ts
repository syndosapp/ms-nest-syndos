import { Module } from '@nestjs/common';
import { SupabaseModule } from '../../supabase/supabase.module';
import { WhatsAppSenderModule } from '../shared/whatsapp-sender.module';
import { VisitanteCreatedHandler } from './application/handlers/visitante-created.handler';
import { WebhookAuthService } from './application/services/webhook-auth.service';
import { WebhookIdempotencyService } from './application/services/webhook-idempotency.service';
import { WebhookController } from './presentation/webhook.controller';

@Module({
  imports: [SupabaseModule, WhatsAppSenderModule.forRoot()],
  controllers: [WebhookController],
  providers: [
    WebhookAuthService,
    WebhookIdempotencyService,
    VisitanteCreatedHandler,
  ],
})
export class WebhookModule {}
