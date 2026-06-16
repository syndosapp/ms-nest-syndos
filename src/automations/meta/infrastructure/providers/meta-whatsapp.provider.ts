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
export class MetaWhatsAppProvider implements WhatsAppSenderPort, OnModuleInit {
  private readonly logger = new Logger(MetaWhatsAppProvider.name);
  private accessToken = '';
  private phoneNumberId = '';
  private apiVersion = 'v22.0';

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    this.accessToken =
      this.configService.get<string>('WHATSAPP_ACCESS_TOKEN') ?? '';
    this.phoneNumberId =
      this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID') ?? '';
    this.apiVersion =
      this.configService.get<string>('WHATSAPP_API_VERSION') ?? 'v22.0';

    if (!this.accessToken || !this.phoneNumberId) {
      throw new Error(
        'Variaveis WHATSAPP_ACCESS_TOKEN e WHATSAPP_PHONE_NUMBER_ID sao obrigatorias para o provedor Meta.',
      );
    }
  }

  async sendTextMessage(input: SendWhatsAppMessageInput): Promise<void> {
    const to = this.normalizePhone(input.to);
    const endpoint = `https://graph.facebook.com/${this.apiVersion}/${this.phoneNumberId}/messages`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.accessToken}`,
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: {
          preview_url: false,
          body: input.message,
        },
      }),
    });

    if (!response.ok) {
      const raw = await response.text();
      this.logger.error(
        `Falha ao enviar mensagem WhatsApp Cloud API: ${response.status} ${raw}`,
      );
      throw new InternalServerErrorException(
        'Nao foi possivel enviar mensagem pelo provedor de WhatsApp.',
      );
    }
  }

  private normalizePhone(phone: string): string {
    return phone.replace(/\D/g, '');
  }
}
