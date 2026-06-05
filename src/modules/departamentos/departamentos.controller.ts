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
import { DepartamentosService } from './departamentos.service';
import {
  CadastrarDepartamentoDto,
  EditarDepartamentoDto,
  CadastrarAreaDto,
  EditarAreaDto,
  CadastrarFuncaoAreaDto,
  EditarFuncaoAreaDto,
  CadastrarMembroAreaDto,
  EditarMembroAreaDto,
} from './departamentos.dto';

@ApiTags('Departamentos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('departamentos')
export class DepartamentosController {
  constructor(private readonly departamentosService: DepartamentosService) {}

  // ─── GET ─────────────────────────────────────────────────────────────────────

  @Get()
  @ApiOperation({ summary: 'Listar departamentos' })
  listarDepartamentos(@CurrentUser() user: RequestUser) {
    return this.departamentosService.listarDepartamentos(user);
  }

  @Get('areas')
  @ApiOperation({ summary: 'Listar todas as áreas' })
  listarAreas(@CurrentUser() user: RequestUser) {
    return this.departamentosService.listarAreas(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar departamento por ID com áreas e membros' })
  buscarPorId(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.departamentosService.buscarDepartamentoPorId(id, user);
  }

  // ─── Departamentos ───────────────────────────────────────────────────────────

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Cadastrar departamento' })
  cadastrarDepartamento(
    @Body() dto: CadastrarDepartamentoDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.departamentosService.cadastrarDepartamento(dto, user);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Editar departamento' })
  editarDepartamento(
    @Param('id') id: string,
    @Body() dto: EditarDepartamentoDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.departamentosService.editarDepartamento(id, dto, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Excluir departamento (soft delete)' })
  excluirDepartamento(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.departamentosService.excluirDepartamento(id, user);
  }

  @Patch(':id/toggle-ativo')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Alternar status ativo do departamento' })
  toggleAtivoDepartamento(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.departamentosService.toggleAtivoDepartamento(id, user);
  }

  // ─── Areas ───────────────────────────────────────────────────────────────────

  @Post('areas')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Cadastrar área' })
  cadastrarArea(
    @Body() dto: CadastrarAreaDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.departamentosService.cadastrarArea(dto, user);
  }

  @Patch('areas/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Editar área' })
  editarArea(
    @Param('id') id: string,
    @Body() dto: EditarAreaDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.departamentosService.editarArea(id, dto, user);
  }

  @Delete('areas/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Excluir área (soft delete)' })
  excluirArea(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.departamentosService.excluirArea(id, user);
  }

  @Patch('areas/:id/toggle-ativo')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Alternar status ativo da área' })
  toggleAtivoArea(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.departamentosService.toggleAtivoArea(id, user);
  }

  // ─── Funcoes Area ─────────────────────────────────────────────────────────────

  @Post('areas/funcoes')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Cadastrar função de área' })
  cadastrarFuncao(
    @Body() dto: CadastrarFuncaoAreaDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.departamentosService.cadastrarFuncao(dto, user);
  }

  @Patch('areas/funcoes/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Editar função de área' })
  editarFuncao(
    @Param('id') id: string,
    @Body() dto: EditarFuncaoAreaDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.departamentosService.editarFuncao(id, dto, user);
  }

  @Delete('areas/funcoes/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Excluir função de área (soft delete)' })
  excluirFuncao(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.departamentosService.excluirFuncao(id, user);
  }

  // ─── Membros Area ─────────────────────────────────────────────────────────────

  @Post('areas/:areaId/membros')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Cadastrar membro em área' })
  cadastrarMembroArea(
    @Body() dto: CadastrarMembroAreaDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.departamentosService.cadastrarMembroArea(dto, user);
  }

  @Patch('areas/membros/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Editar funções de membro em área' })
  editarMembroArea(
    @Param('id') id: string,
    @Body() dto: EditarMembroAreaDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.departamentosService.editarMembroArea(id, dto, user);
  }

  @Delete('areas/membros/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Excluir membro de área (soft delete)' })
  excluirMembroArea(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.departamentosService.excluirMembroArea(id, user);
  }
}
