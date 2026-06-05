import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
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
import { CelulasService } from './celulas.service';
import {
  CadastrarCelulaDto,
  EditarCelulaDto,
  CadastrarMembroCelulaDto,
  CadastrarSupervisaoDto,
  EditarSupervisaoDto,
} from './celulas.dto';

@ApiTags('Células')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('celulas')
export class CelulasController {
  constructor(private readonly celulasService: CelulasService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todas as células' })
  listar(@CurrentUser() user: RequestUser) {
    return this.celulasService.listar(user);
  }

  @Get('supervisoes')
  @ApiOperation({ summary: 'Listar supervisões' })
  listarSupervisoes(@CurrentUser() user: RequestUser) {
    return this.celulasService.listarSupervisoes(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar célula por ID com membros' })
  buscarPorId(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.celulasService.buscarPorId(id, user);
  }

  @Post()
  @ApiOperation({ summary: 'Cadastrar célula' })
  cadastrar(
    @Body() dto: CadastrarCelulaDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.celulasService.cadastrar(dto, user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Editar célula' })
  @ApiParam({ name: 'id', description: 'ID da célula' })
  editar(
    @Param('id') id: string,
    @Body() dto: EditarCelulaDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.celulasService.editar(id, dto, user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Excluir célula (soft delete)' })
  @ApiParam({ name: 'id', description: 'ID da célula' })
  excluir(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.celulasService.excluir(id, user);
  }

  @Patch(':id/toggle-ativo')
  @ApiOperation({ summary: 'Ativar ou desativar célula' })
  @ApiParam({ name: 'id', description: 'ID da célula' })
  toggleAtivo(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.celulasService.toggleAtivo(id, user);
  }

  @Post(':celulaId/membros')
  @ApiOperation({ summary: 'Cadastrar membro na célula' })
  @ApiParam({ name: 'celulaId', description: 'ID da célula' })
  cadastrarMembro(
    @Param('celulaId') celulaId: string,
    @Body() dto: CadastrarMembroCelulaDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.celulasService.cadastrarMembro(celulaId, dto, user);
  }

  @Post('supervisoes')
  @ApiOperation({ summary: 'Cadastrar supervisão' })
  cadastrarSupervisao(
    @Body() dto: CadastrarSupervisaoDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.celulasService.cadastrarSupervisao(dto, user);
  }

  @Patch('supervisoes/:id')
  @ApiOperation({ summary: 'Editar supervisão' })
  @ApiParam({ name: 'id', description: 'ID da supervisão' })
  editarSupervisao(
    @Param('id') id: string,
    @Body() dto: EditarSupervisaoDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.celulasService.editarSupervisao(id, dto, user);
  }
}
