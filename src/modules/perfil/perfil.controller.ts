import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequestUser } from '../../common/types/auth.types';
import { PerfilService } from './perfil.service';
import { AtualizarPerfilDto, AlterarSenhaDto } from './perfil.dto';

@ApiTags('Perfil')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('perfil')
export class PerfilController {
  constructor(private readonly perfilService: PerfilService) {}

  @Get()
  @ApiOperation({ summary: 'Obter perfil do usuário logado' })
  getPerfil(@CurrentUser() user: RequestUser) {
    return this.perfilService.getPerfil(user);
  }

  @Patch()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar dados do perfil' })
  atualizarPerfil(
    @Body() dto: AtualizarPerfilDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.perfilService.atualizarPerfil(dto, user);
  }

  @Patch('senha')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Alterar senha do usuário' })
  alterarSenha(
    @Body() dto: AlterarSenhaDto,
    @CurrentUser() user: RequestUser,
    @Request() req: any,
  ) {
    return this.perfilService.alterarSenha(dto, req.accessToken, user);
  }
}
