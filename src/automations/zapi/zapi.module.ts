import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { WHATSAPP_SENDER } from '../shared/application/ports/whatsapp-sender.port';
import { ZapiWhatsAppProvider } from './infrastructure/providers/zapi-whatsapp.provider';

@Module({
  imports: [ConfigModule],
  providers: [
    ZapiWhatsAppProvider,
    {
      provide: WHATSAPP_SENDER,
      useExisting: ZapiWhatsAppProvider,
    },
  ],
  exports: [WHATSAPP_SENDER],
})
export class ZapiModule {}
