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
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequestUser } from '../../common/types/auth.types';
import { PessoasService } from './pessoas.service';
import {
  AtualizarEnderecoDto,
  AtualizarInfoPessoaDto,
  ConcederAcessoDto,
  GerenciarAcessoDto,
} from './pessoas.dto';

@ApiTags('Pessoas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('pessoas')
export class PessoasController {
  constructor(private readonly pessoasService: PessoasService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todas as pessoas' })
  listar(
    @CurrentUser() user: RequestUser,
    @Query('busca') busca?: string,
  ) {
    return this.pessoasService.listar(user, busca);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar pessoa por ID' })
  buscarPorId(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.pessoasService.buscarPorId(id, user);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar informações da pessoa' })
  atualizarInfo(
    @Param('id') id: string,
    @Body() dto: AtualizarInfoPessoaDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.pessoasService.atualizarInfo(id, dto, user);
  }

  @Patch(':id/toggle-ativo')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ativar ou desativar pessoa' })
  toggleAtivo(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.pessoasService.toggleAtivo(id, user);
  }

  @Patch(':id/acesso')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Gerenciar nível de acesso do usuário' })
  gerenciarAcesso(
    @Param('id') id: string,
    @Body() dto: GerenciarAcessoDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.pessoasService.gerenciarAcesso(id, dto, user);
  }

  @Post(':id/acesso')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Conceder acesso à plataforma via convite por e-mail' })
  concederAcesso(
    @Param('id') id: string,
    @Body() dto: ConcederAcessoDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.pessoasService.concederAcesso(id, dto, user);
  }

  @Patch(':id/endereco')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar endereço da pessoa' })
  atualizarEndereco(
    @Param('id') id: string,
    @Body() dto: AtualizarEnderecoDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.pessoasService.atualizarEndereco(id, dto, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Excluir pessoa (soft delete)' })
  excluir(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.pessoasService.excluir(id, user);
  }

  @Delete('membros-celula/:membroId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remover membro de célula (soft delete)' })
  excluirMembroCelula(
    @Param('membroId') membroId: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.pessoasService.excluirMembroCelula(membroId, user);
  }
}
