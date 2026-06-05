import {
  Injectable,
  InternalServerErrorException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  SendWhatsAppMessageInput,
  WhatsAppSenderPort,
} from '../../../shared/application/ports/whatsapp-sender.port';

@Injectable()
export class ZapiWhatsAppProvider implements WhatsAppSenderPort, OnModuleInit {
  private readonly logger = new Logger(ZapiWhatsAppProvider.name);
  private zapiApiUrl = '';
  private zapiToken = '';

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    this.zapiApiUrl = this.configService.get<string>('ZAPI_API_URL') ?? '';
    this.zapiToken = this.configService.get<string>('ZAPI_TOKEN') ?? '';

    if (!this.zapiApiUrl || !this.zapiToken) {
      throw new Error(
        'Variaveis ZAPI_API_URL e ZAPI_TOKEN sao obrigatorias para o modulo de automacoes.',
      );
    }
  }

  async sendTextMessage(input: SendWhatsAppMessageInput): Promise<void> {
    const to = this.normalizePhone(input.to);
    const endpoint = `${this.zapiApiUrl.replace(/\/$/, '')}/send-text`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.zapiToken}`,
        'Client-Token': this.zapiToken,
      },
      body: JSON.stringify({
        phone: to,
        message: input.message,
      }),
    });

    if (!response.ok) {
      const raw = await response.text();
      this.logger.error(`Falha ao enviar mensagem Z-API: ${response.status} ${raw}`);
      throw new InternalServerErrorException(
        'Nao foi possivel enviar mensagem pelo provedor de WhatsApp.',
      );
    }
  }

  private normalizePhone(phone: string): string {
    return phone.replace(/\D/g, '');
  }
}
