import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { VisitantesInativosService } from '../../application/services/visitantes-inativos.service';

@Injectable()
export class VisitantesInativosScheduler {
  private readonly logger = new Logger(VisitantesInativosScheduler.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly visitantesInativosService: VisitantesInativosService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_8AM, {
    timeZone: 'America/Sao_Paulo',
  })
  async handleDaily(): Promise<void> {
    const enabled =
      (this.configService.get<string>('AUTOMATIONS_CRON_ENABLED') ?? 'true') ===
      'true';

    if (!enabled) {
      this.logger.log('Cron de automacoes desabilitado por env.');
      return;
    }

    this.logger.log('Iniciando rotina diaria de visitantes inativos.');
    await this.visitantesInativosService.processarVisitantesInativos();
    this.logger.log('Rotina diaria de visitantes inativos finalizada.');
  }
}
