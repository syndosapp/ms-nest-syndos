import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'crypto';

@Injectable()
export class WebhookAuthService {
  private readonly webhookSecret: string;

  constructor(private readonly configService: ConfigService) {
    this.webhookSecret =
      this.configService.get<string>('AUTOMATIONS_WEBHOOK_SECRET') ?? '';

    if (!this.webhookSecret) {
      throw new Error(
        'A variavel AUTOMATIONS_WEBHOOK_SECRET e obrigatoria para receber webhooks.',
      );
    }
  }

  validateSecret(receivedSecret?: string) {
    if (!receivedSecret) {
      throw new UnauthorizedException('Webhook secret ausente.');
    }

    const expected = Buffer.from(this.webhookSecret, 'utf8');
    const received = Buffer.from(receivedSecret, 'utf8');

    if (
      expected.length !== received.length ||
      !timingSafeEqual(expected, received)
    ) {
      throw new UnauthorizedException('Webhook secret invalido.');
    }
  }
}
