import { Injectable, Logger } from '@nestjs/common';
import { SupabaseService } from '../../../../supabase/supabase.service';

@Injectable()
export class WebhookIdempotencyService {
  private readonly logger = new Logger(WebhookIdempotencyService.name);
  private readonly memoryCache = new Set<string>();
  private warnedAboutFallback = false;

  constructor(private readonly supabase: SupabaseService) {}

  async registerOrSkip(eventId: string): Promise<boolean> {
    const { error } = await this.supabase
      .adminClient()
      .from('automations_webhook_idempotency')
      .insert({
        event_id: eventId,
        processed_at: new Date().toISOString(),
      });

    if (!error) {
      return true;
    }

    if (error.code === '23505') {
      return false;
    }

    // Fallback para facilitar testes locais quando a tabela ainda nao existe.
    if (!this.warnedAboutFallback) {
      this.warnedAboutFallback = true;
      this.logger.warn(
        'Tabela automations_webhook_idempotency nao encontrada. Usando idempotencia em memoria.',
      );
    }

    if (this.memoryCache.has(eventId)) {
      return false;
    }

    this.memoryCache.add(eventId);
    return true;
  }
}
