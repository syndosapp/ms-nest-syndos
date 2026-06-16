import { DynamicModule, Module } from '@nestjs/common';
import { MetaWhatsAppModule } from '../meta/meta-whatsapp.module';
import { ZapiModule } from '../zapi/zapi.module';

type WhatsAppProvider = 'zapi' | 'meta';

function resolveProvider(): WhatsAppProvider {
  const raw = (process.env.WHATSAPP_PROVIDER ?? 'zapi').toLowerCase();

  if (raw === 'meta' || raw === 'official' || raw === 'cloud') {
    return 'meta';
  }

  return 'zapi';
}

@Module({})
export class WhatsAppSenderModule {
  static forRoot(): DynamicModule {
    const provider = resolveProvider();
    const selectedModule =
      provider === 'meta' ? MetaWhatsAppModule : ZapiModule;

    return {
      module: WhatsAppSenderModule,
      imports: [selectedModule],
      exports: [selectedModule],
    };
  }
}
