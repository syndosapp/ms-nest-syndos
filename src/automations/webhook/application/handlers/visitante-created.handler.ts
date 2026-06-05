import { Inject, Injectable, Logger } from '@nestjs/common';
import { SupabaseService } from '../../../../supabase/supabase.service';
import {
  WHATSAPP_SENDER,
  WhatsAppSenderPort,
} from '../../../shared/application/ports/whatsapp-sender.port';
import { SupabaseVisitanteCreatedDto } from '../../presentation/dto/supabase-visitante-created.dto';
import { WebhookIdempotencyService } from '../services/webhook-idempotency.service';

@Injectable()
export class VisitanteCreatedHandler {
  private readonly logger = new Logger(VisitanteCreatedHandler.name);

  constructor(
    private readonly supabase: SupabaseService,
    private readonly idempotency: WebhookIdempotencyService,
    @Inject(WHATSAPP_SENDER) private readonly whatsappSender: WhatsAppSenderPort,
  ) {}

  async handle(payload: SupabaseVisitanteCreatedDto, eventId: string): Promise<void> {
    const firstTime = await this.idempotency.registerOrSkip(eventId);

    if (!firstTime) {
      this.logger.log(`Evento duplicado ignorado: ${eventId}`);
      return;
    }

    const cartaoId = payload.record.id;
    const recordIgrejaId = payload.record.id_igreja;
    const recordResponsavelId = payload.record.id_responsavel;
    const recordPessoaId = payload.record.id_pessoa;
    const db = this.supabase.adminClient();

    const { data: cartao, error: cartaoError } = await db
      .from('cartao_consolidacao')
      .select('id, id_igreja, id_responsavel, id_pessoa, criado_em')
      .eq('id', cartaoId)
      .maybeSingle();

    if (cartaoError || !cartao) {
      this.logger.warn(`Cartao nao encontrado para webhook: ${cartaoId}`);
      return;
    }

    const igrejaId = (cartao.id_igreja ?? recordIgrejaId) as string | undefined;
    const responsavelId = (cartao.id_responsavel ?? recordResponsavelId) as
      | string
      | undefined;
    const visitantePessoaId = (cartao.id_pessoa ?? recordPessoaId) as string | undefined;

    if (!igrejaId || !responsavelId || !visitantePessoaId) {
      this.logger.warn(`Payload incompleto para envio de notificacao: ${cartaoId}`);
      return;
    }

    const [responsavelResult, visitanteResult] = await Promise.all([
      db
        .from('usuarios')
        .select('pessoas(nome, telefone)')
        .eq('id', responsavelId)
        .eq('id_igreja', igrejaId)
        .maybeSingle(),
      db
        .from('pessoas')
        .select('nome')
        .eq('id', visitantePessoaId)
        .eq('id_igreja', igrejaId)
        .maybeSingle(),
    ]);

    const responsavelPessoa = responsavelResult.data?.pessoas as
      | { nome?: string; telefone?: string }
      | null;

    if (!responsavelPessoa?.telefone) {
      this.logger.warn(`Responsavel sem telefone para cartao ${cartaoId}`);
      return;
    }

    const nomeResponsavel = responsavelPessoa.nome ?? 'Lider';
    const nomeVisitante = visitanteResult.data?.nome ?? 'Novo visitante';

    const message = [
      `Ola, ${nomeResponsavel}.`,
      `Um novo visitante (${nomeVisitante}) foi cadastrado para acompanhamento.`,
      `Acesse o Syndos para iniciar o contato.`,
    ].join('\n');

    await this.whatsappSender.sendTextMessage({
      to: responsavelPessoa.telefone,
      message,
    });
  }
}
