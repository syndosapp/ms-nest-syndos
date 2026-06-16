import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { SupabaseModule } from '../../supabase/supabase.module';
import { WhatsAppSenderModule } from '../shared/whatsapp-sender.module';
import { VisitantesInativosService } from './application/services/visitantes-inativos.service';
import { VisitantesInativosScheduler } from './infrastructure/schedulers/visitantes-inativos.scheduler';

@Module({
  imports: [ScheduleModule.forRoot(), SupabaseModule, WhatsAppSenderModule.forRoot()],
  providers: [VisitantesInativosService, VisitantesInativosScheduler],
})
export class JobsModule {}
