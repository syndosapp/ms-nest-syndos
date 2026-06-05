import { Module } from '@nestjs/common';
import { ConfiguracoesController } from './configuracoes.controller';
import { ConfiguracoesService } from './configuracoes.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Module({
  controllers: [ConfiguracoesController],
  providers: [ConfiguracoesService, JwtAuthGuard],
  exports: [ConfiguracoesService],
})
export class ConfiguracoesModule {}
