import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { WHATSAPP_SENDER } from '../shared/application/ports/whatsapp-sender.port';
import { MetaWhatsAppProvider } from './infrastructure/providers/meta-whatsapp.provider';

@Module({
  imports: [ConfigModule],
  providers: [
    MetaWhatsAppProvider,
    {
      provide: WHATSAPP_SENDER,
      useExisting: MetaWhatsAppProvider,
    },
  ],
  exports: [WHATSAPP_SENDER],
})
export class MetaWhatsAppModule {}
