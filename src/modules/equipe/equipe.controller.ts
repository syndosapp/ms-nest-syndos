import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequestUser } from '../../common/types/auth.types';
import { EquipeService } from './equipe.service';
import { CadastrarMembroEquipeDto, EditarMembroEquipeDto } from './equipe.dto';

@ApiTags('Equipe')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('equipe')
export class EquipeController {
  constructor(private readonly equipeService: EquipeService) {}

  @Get()
  @ApiOperation({ summary: 'Listar membros da equipe' })
  listar(@CurrentUser() user: RequestUser) {
    return this.equipeService.listar(user);
  }

  @Post()
  @ApiOperation({ summary: 'Cadastrar membro da equipe' })
  cadastrar(
    @Body() dto: CadastrarMembroEquipeDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.equipeService.cadastrar(dto, user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Editar membro da equipe' })
  @ApiParam({ name: 'id', description: 'ID da pessoa' })
  editar(
    @Param('id') id: string,
    @Body() dto: EditarMembroEquipeDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.equipeService.editar(id, dto, user);
  }

  @Patch(':id/toggle-ativo')
  @ApiOperation({ summary: 'Ativar ou desativar membro da equipe' })
  @ApiParam({ name: 'id', description: 'ID da pessoa' })
  toggleAtivo(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.equipeService.toggleAtivo(id, user);
  }
}
