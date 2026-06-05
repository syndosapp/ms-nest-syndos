import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { OnboardingService } from './onboarding.service';
import { CriarIgrejaDto } from './onboarding.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequestUser } from '../../common/types/auth.types';

@ApiTags('Onboarding')
@ApiBearerAuth()
@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @Post('criar-igreja')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Criar nova igreja e configurar dados iniciais' })
  @ApiResponse({ status: 201, description: 'Igreja criada com sucesso' })
  @ApiResponse({ status: 400, description: 'Erro ao criar igreja' })
  @ApiResponse({ status: 401, description: 'Token inválido ou expirado' })
  async criarIgrejaAction(
    @Body() dto: CriarIgrejaDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.onboardingService.criarIgreja(dto, user.userId);
  }
}
