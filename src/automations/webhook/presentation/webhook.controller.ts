import { Body, Controller, Headers, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { VisitanteCreatedHandler } from '../application/handlers/visitante-created.handler';
import { WebhookAuthService } from '../application/services/webhook-auth.service';
import { SupabaseVisitanteCreatedDto } from './dto/supabase-visitante-created.dto';

@ApiTags('Automations Webhooks')
@Controller('automations/webhooks')
export class WebhookController {
  constructor(
    private readonly webhookAuthService: WebhookAuthService,
    private readonly visitanteCreatedHandler: VisitanteCreatedHandler,
  ) {}

  @Post('supabase/visitante-criado')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Recebe webhook do Supabase para novo visitante' })
  async onVisitanteCriado(
    @Body() payload: SupabaseVisitanteCreatedDto,
    @Headers('x-webhook-secret') webhookSecret?: string,
    @Headers('x-supabase-event-id') supabaseEventId?: string,
    @Headers('x-webhook-id') webhookId?: string,
  ) {
    this.webhookAuthService.validateSecret(webhookSecret);

    if (payload.type !== 'INSERT' || payload.table !== 'cartao_consolidacao') {
      return { success: true, ignored: true };
    }

    const eventId =
      supabaseEventId ||
      webhookId ||
      `${payload.schema}.${payload.table}.${payload.record.id}.${payload.type}`;

    await this.visitanteCreatedHandler.handle(payload, eventId);

    return { success: true };
  }
}
