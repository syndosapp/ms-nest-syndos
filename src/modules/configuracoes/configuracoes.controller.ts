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
import { ConfiguracoesService } from './configuracoes.service';
import {
  NomeDto,
  CriarEtapaDto,
  EditarEtapaDto,
  ReordenarEtapasDto,
  AtualizarIgrejaDto,
  AtualizarCelulasConfigDto,
} from './configuracoes.dto';

@ApiTags('Configurações')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('configuracoes')
export class ConfiguracoesController {
  constructor(private readonly configuracoesService: ConfiguracoesService) {}

  // ─── GET ─────────────────────────────────────────────────────────────────────

  @Get('cargos')
  @ApiOperation({ summary: 'Listar cargos' })
  listarCargos(@CurrentUser() user: RequestUser) {
    return this.configuracoesService.listarCargos(user);
  }

  @Get('faixas-etarias')
  @ApiOperation({ summary: 'Listar faixas etárias' })
  listarFaixasEtarias(@CurrentUser() user: RequestUser) {
    return this.configuracoesService.listarFaixasEtarias(user);
  }

  @Get('tipos-pessoas')
  @ApiOperation({ summary: 'Listar tipos de pessoas' })
  listarTiposPessoas(@CurrentUser() user: RequestUser) {
    return this.configuracoesService.listarTiposPessoas(user);
  }

  @Get('funcoes-celula')
  @ApiOperation({ summary: 'Listar funções de célula' })
  listarFuncoesCelula(@CurrentUser() user: RequestUser) {
    return this.configuracoesService.listarFuncoesCelula(user);
  }

  @Get('etapas')
  @ApiOperation({ summary: 'Listar etapas de consolidação ordenadas' })
  listarEtapas(@CurrentUser() user: RequestUser) {
    return this.configuracoesService.listarEtapas(user);
  }

  @Get('igreja')
  @ApiOperation({ summary: 'Obter configurações da igreja' })
  getConfigIgreja(@CurrentUser() user: RequestUser) {
    return this.configuracoesService.getConfigIgreja(user);
  }

  // ─── Cargos ───────────────────────────────────────────────────────────────────

  @Post('cargos')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar cargo' })
  criarCargo(
    @Body() dto: NomeDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.criarCargo(dto, user);
  }

  @Patch('cargos/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Editar cargo' })
  editarCargo(
    @Param('id') id: string,
    @Body() dto: NomeDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.editarCargo(id, dto, user);
  }

  @Delete('cargos/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Excluir cargo (soft delete)' })
  excluirCargo(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.excluirCargo(id, user);
  }

  // ─── Faixas Etárias ───────────────────────────────────────────────────────────

  @Post('faixas-etarias')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar faixa etária' })
  criarFaixaEtaria(
    @Body() dto: NomeDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.criarFaixaEtaria(dto, user);
  }

  @Patch('faixas-etarias/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Editar faixa etária' })
  editarFaixaEtaria(
    @Param('id') id: string,
    @Body() dto: NomeDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.editarFaixaEtaria(id, dto, user);
  }

  @Delete('faixas-etarias/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Excluir faixa etária (soft delete)' })
  excluirFaixaEtaria(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.excluirFaixaEtaria(id, user);
  }

  // ─── Tipos Pessoas ────────────────────────────────────────────────────────────

  @Post('tipos-pessoas')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar tipo de pessoa' })
  criarTipoPessoa(
    @Body() dto: NomeDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.criarTipoPessoa(dto, user);
  }

  @Patch('tipos-pessoas/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Editar tipo de pessoa' })
  editarTipoPessoa(
    @Param('id') id: string,
    @Body() dto: NomeDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.editarTipoPessoa(id, dto, user);
  }

  @Delete('tipos-pessoas/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Excluir tipo de pessoa (soft delete)' })
  excluirTipoPessoa(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.excluirTipoPessoa(id, user);
  }

  // ─── Funções Célula ───────────────────────────────────────────────────────────

  @Post('funcoes-celula')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar função de célula' })
  criarFuncaoCelula(
    @Body() dto: NomeDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.criarFuncaoCelula(dto, user);
  }

  @Patch('funcoes-celula/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Editar função de célula' })
  editarFuncaoCelula(
    @Param('id') id: string,
    @Body() dto: NomeDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.editarFuncaoCelula(id, dto, user);
  }

  @Delete('funcoes-celula/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Excluir função de célula (soft delete)' })
  excluirFuncaoCelula(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.excluirFuncaoCelula(id, user);
  }

  // ─── Etapas Consolidação ──────────────────────────────────────────────────────

  @Post('etapas')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar etapa de consolidação' })
  criarEtapa(
    @Body() dto: CriarEtapaDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.criarEtapa(dto, user);
  }

  @Patch('etapas/reordenar')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reordenar etapas de consolidação' })
  reordenarEtapas(
    @Body() dto: ReordenarEtapasDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.reordenarEtapas(dto, user);
  }

  @Patch('etapas/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Editar etapa de consolidação' })
  editarEtapa(
    @Param('id') id: string,
    @Body() dto: EditarEtapaDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.editarEtapa(id, dto, user);
  }

  @Delete('etapas/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Excluir etapa de consolidação (soft delete)' })
  excluirEtapa(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.excluirEtapa(id, user);
  }

  @Patch('etapas/:id/toggle')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Alternar status ativo da etapa' })
  toggleEtapa(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.toggleEtapa(id, user);
  }

  // ─── Igreja ───────────────────────────────────────────────────────────────────

  @Patch('igreja')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar dados da igreja' })
  atualizarIgreja(
    @Body() dto: AtualizarIgrejaDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.atualizarIgreja(dto, user);
  }

  @Patch('celulas-config')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar configurações de células' })
  atualizarCelulasConfig(
    @Body() dto: AtualizarCelulasConfigDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.configuracoesService.atualizarCelulasConfig(dto, user);
  }
}
