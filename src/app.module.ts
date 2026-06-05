import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';

import { SupabaseModule } from './supabase/supabase.module';
import { GlobalExceptionFilter } from './common/filters/http-exception.filter';

import { AuthModule } from './modules/auth/auth.module';
import { OnboardingModule } from './modules/onboarding/onboarding.module';
import { VisitantesModule } from './modules/visitantes/visitantes.module';
import { PessoasModule } from './modules/pessoas/pessoas.module';
import { CelulasModule } from './modules/celulas/celulas.module';
import { EquipeModule } from './modules/equipe/equipe.module';
import { DepartamentosModule } from './modules/departamentos/departamentos.module';
import { ConfiguracoesModule } from './modules/configuracoes/configuracoes.module';
import { PerfilModule } from './modules/perfil/perfil.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AutomationsModule } from './automations/automations.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    SupabaseModule,
    AuthModule,
    OnboardingModule,
    VisitantesModule,
    PessoasModule,
    CelulasModule,
    EquipeModule,
    DepartamentosModule,
    ConfiguracoesModule,
    PerfilModule,
    DashboardModule,
    AutomationsModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule {}
