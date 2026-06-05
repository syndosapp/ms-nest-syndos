import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { RequestUser } from '../../common/types/auth.types';
import {
  CadastrarCelulaDto,
  EditarCelulaDto,
  CadastrarMembroCelulaDto,
  CadastrarSupervisaoDto,
  EditarSupervisaoDto,
} from './celulas.dto';

type SuccessResponse<T = undefined> = T extends undefined
  ? { success: true }
  : { success: true; data: T };

type ErrorResponse = { error: string };

type ServiceResult<T = undefined> = SuccessResponse<T> | ErrorResponse;

@Injectable()
export class CelulasService {
  constructor(private readonly supabase: SupabaseService) {}

  async listar(user: RequestUser): Promise<ServiceResult<unknown[]>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('celulas')
      .select(`
        id, nome, dia, hora, cep, endereco_completo, link_localizacao, latitude, longitude, ativo,
        supervisoes_celulas (id, nome)
      `)
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .order('nome');

    if (error) return { error: error.message };
    return { success: true, data: data ?? [] };
  }

  async buscarPorId(celulaId: string, user: RequestUser): Promise<ServiceResult<unknown>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('celulas')
      .select(`
        id, nome, dia, hora, cep, endereco_completo, link_localizacao, latitude, longitude, ativo,
        supervisoes_celulas (id, nome),
        membros_celula (
          id, excluido,
          pessoas (id, nome, telefone),
          membros_celula_funcoes (id, funcoes_celula (id, nome))
        )
      `)
      .eq('id', celulaId)
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .single();

    if (error || !data) return { error: error?.message ?? 'Célula não encontrada' };
    return { success: true, data };
  }

  async listarSupervisoes(user: RequestUser): Promise<ServiceResult<unknown[]>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('supervisoes_celulas')
      .select('id, nome, id_supervisor1, id_supervisor2')
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .order('nome');

    if (error) return { error: error.message };
    return { success: true, data: data ?? [] };
  }

  async cadastrar(
    dto: CadastrarCelulaDto,
    user: RequestUser,
  ): Promise<ServiceResult<{ id: string }>> {
    let supervisaoId = dto.id_supervisao;

    if (dto.nova_supervisao_nome) {
      const { data: novaSuper, error: superError } = await this.supabase
        .adminClient()
        .from('supervisoes_celulas')
        .insert({ nome: dto.nova_supervisao_nome, id_igreja: user.igrejaId })
        .select('id')
        .single();

      if (superError || !novaSuper) {
        return { error: superError?.message ?? 'Erro ao criar supervisão' };
      }

      supervisaoId = novaSuper.id;
    }

    const { data: celula, error } = await this.supabase
      .adminClient()
      .from('celulas')
      .insert({
        nome: dto.nome,
        dia: dto.dia,
        hora: dto.hora,
        cep: dto.cep,
        endereco_completo: dto.endereco_completo,
        link_localizacao: dto.link_localizacao,
        latitude: dto.latitude,
        longitude: dto.longitude,
        id_supervisao: supervisaoId,
        id_igreja: user.igrejaId,
        ativo: true,
      })
      .select('id')
      .single();

    if (error || !celula) {
      return { error: error?.message ?? 'Erro ao cadastrar célula' };
    }

    return { success: true, data: { id: celula.id } };
  }

  async editar(
    celulaId: string,
    dto: EditarCelulaDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const updateObj: Record<string, unknown> = {};

    if (dto.nome !== undefined) updateObj.nome = dto.nome;
    if (dto.dia !== undefined) updateObj.dia = dto.dia;
    if (dto.hora !== undefined) updateObj.hora = dto.hora;
    if (dto.cep !== undefined) updateObj.cep = dto.cep;
    if (dto.endereco_completo !== undefined)
      updateObj.endereco_completo = dto.endereco_completo;
    if (dto.link_localizacao !== undefined)
      updateObj.link_localizacao = dto.link_localizacao;
    if (dto.latitude !== undefined) updateObj.latitude = dto.latitude;
    if (dto.longitude !== undefined) updateObj.longitude = dto.longitude;
    if (dto.id_supervisao !== undefined)
      updateObj.id_supervisao = dto.id_supervisao;

    const { error } = await this.supabase
      .adminClient()
      .from('celulas')
      .update(updateObj)
      .eq('id', celulaId)
      .eq('id_igreja', user.igrejaId);

    if (error) {
      return { error: error.message };
    }

    return { success: true };
  }

  async excluir(celulaId: string, user: RequestUser): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('celulas')
      .update({
        excluido: true,
        data_exclusao: new Date().toISOString(),
      })
      .eq('id', celulaId)
      .eq('id_igreja', user.igrejaId);

    if (error) {
      return { error: error.message };
    }

    return { success: true };
  }

  async toggleAtivo(
    celulaId: string,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const { data: celula, error: fetchError } = await this.supabase
      .adminClient()
      .from('celulas')
      .select('ativo')
      .eq('id', celulaId)
      .eq('id_igreja', user.igrejaId)
      .single();

    if (fetchError || !celula) {
      return { error: fetchError?.message ?? 'Célula não encontrada' };
    }

    const { error } = await this.supabase
      .adminClient()
      .from('celulas')
      .update({ ativo: !celula.ativo })
      .eq('id', celulaId)
      .eq('id_igreja', user.igrejaId);

    if (error) {
      return { error: error.message };
    }

    return { success: true };
  }

  async cadastrarMembro(
    celulaId: string,
    dto: CadastrarMembroCelulaDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    let pessoaId: string;

    if (dto.pessoa_mode === 'criar') {
      const { data: pessoa, error: pessoaError } = await this.supabase
        .adminClient()
        .from('pessoas')
        .insert({
          nome: dto.nome,
          telefone: dto.telefone,
          cep: dto.cep,
          endereco_completo: dto.endereco_completo,
          id_igreja: user.igrejaId,
          ativo: true,
        })
        .select('id')
        .single();

      if (pessoaError || !pessoa) {
        return { error: pessoaError?.message ?? 'Erro ao criar pessoa' };
      }

      pessoaId = pessoa.id;
    } else {
      if (!dto.id_pessoa) {
        return { error: 'id_pessoa é obrigatório no modo selecionar' };
      }
      pessoaId = dto.id_pessoa;
    }

    const { data: membro, error: membroError } = await this.supabase
      .adminClient()
      .from('membros_celula')
      .insert({
        id_pessoa: pessoaId,
        id_celula: celulaId,
        id_igreja: user.igrejaId,
        id_usuario_alteracao: user.userId,
      })
      .select('id')
      .single();

    if (membroError || !membro) {
      return { error: membroError?.message ?? 'Erro ao cadastrar membro' };
    }

    if (dto.funcao_ids && dto.funcao_ids.length > 0) {
      const funcaoInserts = dto.funcao_ids.map((funcaoId) => ({
        id_membros_celula: membro.id,
        id_funcoes_celula: funcaoId,
      }));

      const { error: funcaoError } = await this.supabase
        .adminClient()
        .from('membros_celula_funcoes')
        .insert(funcaoInserts);

      if (funcaoError) {
        return { error: funcaoError.message };
      }
    }

    return { success: true };
  }

  async cadastrarSupervisao(
    dto: CadastrarSupervisaoDto,
    user: RequestUser,
  ): Promise<ServiceResult<{ id: string }>> {
    const { data: supervisao, error } = await this.supabase
      .adminClient()
      .from('supervisoes_celulas')
      .insert({
        nome: dto.nome,
        id_supervisor1: dto.id_supervisor1,
        id_supervisor2: dto.id_supervisor2,
        id_igreja: user.igrejaId,
      })
      .select('id')
      .single();

    if (error || !supervisao) {
      return { error: error?.message ?? 'Erro ao cadastrar supervisão' };
    }

    return { success: true, data: { id: supervisao.id } };
  }

  async editarSupervisao(
    supervisaoId: string,
    dto: EditarSupervisaoDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const updateObj: Record<string, unknown> = {};

    if (dto.nome !== undefined) updateObj.nome = dto.nome;
    if (dto.id_supervisor1 !== undefined)
      updateObj.id_supervisor1 = dto.id_supervisor1;
    if (dto.id_supervisor2 !== undefined)
      updateObj.id_supervisor2 = dto.id_supervisor2;

    const { error } = await this.supabase
      .adminClient()
      .from('supervisoes_celulas')
      .update(updateObj)
      .eq('id', supervisaoId)
      .eq('id_igreja', user.igrejaId);

    if (error) {
      return { error: error.message };
    }

    return { success: true };
  }
}
