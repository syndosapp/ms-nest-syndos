import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SupabaseService } from '../../../../supabase/supabase.service';
import {
  WHATSAPP_SENDER,
  WhatsAppSenderPort,
} from '../../../shared/application/ports/whatsapp-sender.port';

interface VisitanteInativoRow {
  id: string;
  id_igreja: string;
  id_responsavel: string;
  id_pessoa: string;
  criado_em: string;
}

@Injectable()
export class VisitantesInativosService {
  private readonly logger = new Logger(VisitantesInativosService.name);

  constructor(
    private readonly supabase: SupabaseService,
    private readonly configService: ConfigService,
    @Inject(WHATSAPP_SENDER) private readonly whatsappSender: WhatsAppSenderPort,
  ) {}

  async processarVisitantesInativos(): Promise<void> {
    const diasInativo = Number(
      this.configService.get<string>('AUTOMATIONS_INACTIVE_DAYS') ?? '7',
    );
    const limite = new Date(
      Date.now() - diasInativo * 24 * 60 * 60 * 1000,
    ).toISOString();
    const db = this.supabase.adminClient();

    // TODO query de producao:
    // Substitua este select por uma consulta baseada na ULTIMA INTERACAO real
    // (ex.: MAX(historico_consolidacao.criado_em) por cartao) para identificar inatividade.
    // Este bloco usa Service Role Key e ja e o ponto correto para essa regra.
    const { data: visitantes, error } = await db
      .from('cartao_consolidacao')
      .select('id, id_igreja, id_responsavel, id_pessoa, criado_em')
      .eq('excluido', false)
      .not('id_responsavel', 'is', null)
      .lt('criado_em', limite)
      .limit(300);

    if (error) {
      this.logger.error(`Erro ao buscar visitantes inativos: ${error.message}`);
      return;
    }

    const rows = (visitantes ?? []) as VisitanteInativoRow[];
    if (rows.length === 0) {
      this.logger.log('Nenhum visitante inativo para notificar.');
      return;
    }

    const agrupadoPorResponsavel = new Map<
      string,
      { igrejaId: string; visitantePessoaIds: string[] }
    >();

    for (const row of rows) {
      const atual = agrupadoPorResponsavel.get(row.id_responsavel) ?? {
        igrejaId: row.id_igreja,
        visitantePessoaIds: [],
      };
      atual.visitantePessoaIds.push(row.id_pessoa);
      agrupadoPorResponsavel.set(row.id_responsavel, atual);
    }

    for (const [responsavelId, dados] of agrupadoPorResponsavel.entries()) {
      const { data: usuarioResponsavel, error: respError } = await db
        .from('usuarios')
        .select('pessoas(nome, telefone)')
        .eq('id', responsavelId)
        .eq('id_igreja', dados.igrejaId)
        .maybeSingle();

      const responsavel = usuarioResponsavel?.pessoas as
        | { nome?: string; telefone?: string }
        | null;

      if (respError || !responsavel?.telefone) {
        this.logger.warn(
          `Responsavel sem contato valido para notificacao: ${responsavelId}`,
        );
        continue;
      }

      const { data: visitantesInfo } = await db
        .from('pessoas')
        .select('id, nome')
        .in('id', dados.visitantePessoaIds)
        .eq('id_igreja', dados.igrejaId);

      const nomes = (visitantesInfo ?? [])
        .map((item) => item.nome)
        .filter(Boolean)
        .slice(0, 15);

      const total = dados.visitantePessoaIds.length;
      const prefixo = responsavel.nome ? `Ola, ${responsavel.nome}.` : 'Ola, lider.';
      const message = [
        prefixo,
        `Voce tem ${total} visitante(s) sem interacao ha mais de ${diasInativo} dias.`,
        nomes.length > 0 ? `Visitantes: ${nomes.join(', ')}.` : '',
        'Abra o Syndos para atualizar os acompanhamentos.',
      ]
        .filter(Boolean)
        .join('\n');

      await this.whatsappSender.sendTextMessage({
        to: responsavel.telefone,
        message,
      });
    }
  }
}
