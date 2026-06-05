import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequestUser } from '../../common/types/auth.types';
import { VisitantesService } from './visitantes.service';
import {
  AtualizarEnderecoVisitanteDto,
  CadastrarVisitanteDto,
  EditarVisitanteDto,
  MoverVisitanteDto,
  RegistrarInteracaoDto,
} from './visitantes.dto';

@ApiTags('Visitantes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('visitantes')
export class VisitantesController {
  constructor(private readonly visitantesService: VisitantesService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos os cartões de consolidação' })
  listar(@CurrentUser() user: RequestUser) {
    return this.visitantesService.listar(user);
  }

  @Get(':cartaoId')
  @ApiOperation({ summary: 'Buscar cartão de consolidação por ID com histórico' })
  buscarPorId(@Param('cartaoId') cartaoId: string, @CurrentUser() user: RequestUser) {
    return this.visitantesService.buscarPorId(cartaoId, user);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Cadastrar visitante' })
  cadastrar(
    @Body() dto: CadastrarVisitanteDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.visitantesService.cadastrar(dto, user);
  }

  @Patch(':cartaoId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Editar visitante' })
  editar(
    @Param('cartaoId') cartaoId: string,
    @Body() dto: EditarVisitanteDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.visitantesService.editar(cartaoId, dto, user);
  }

  @Patch(':cartaoId/mover')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mover visitante para outra etapa' })
  mover(
    @Param('cartaoId') cartaoId: string,
    @Body() dto: MoverVisitanteDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.visitantesService.mover(cartaoId, dto, user);
  }

  @Post(':cartaoId/interacoes')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar interação com visitante' })
  registrarInteracao(
    @Param('cartaoId') cartaoId: string,
    @Body() dto: RegistrarInteracaoDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.visitantesService.registrarInteracao(cartaoId, dto, user);
  }

  @Delete(':cartaoId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Excluir cartão de consolidação (soft delete)' })
  excluir(
    @Param('cartaoId') cartaoId: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.visitantesService.excluir(cartaoId, user);
  }

  @Patch(':id/endereco')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar endereço do visitante' })
  atualizarEndereco(
    @Param('id') id: string,
    @Body() dto: AtualizarEnderecoVisitanteDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.visitantesService.atualizarEndereco(id, dto, user);
  }
}
