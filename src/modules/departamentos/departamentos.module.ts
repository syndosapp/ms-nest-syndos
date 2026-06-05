import { Module } from '@nestjs/common';
import { DepartamentosController } from './departamentos.controller';
import { DepartamentosService } from './departamentos.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Module({
  controllers: [DepartamentosController],
  providers: [DepartamentosService, JwtAuthGuard],
  exports: [DepartamentosService],
})
export class DepartamentosModule {}
