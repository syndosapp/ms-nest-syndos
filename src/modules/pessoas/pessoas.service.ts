import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { RequestUser } from '../../common/types/auth.types';
import {
  AtualizarEnderecoDto,
  AtualizarInfoPessoaDto,
  ConcederAcessoDto,
  GerenciarAcessoDto,
} from './pessoas.dto';

type ServiceResult<T = undefined> =
  | (T extends undefined ? { success: true } : { success: true; data: T })
  | { error: string };

@Injectable()
export class PessoasService {
  constructor(private readonly supabase: SupabaseService) {}

  async listar(user: RequestUser, busca?: string): Promise<ServiceResult<unknown[]>> {
    let query = this.supabase
      .adminClient()
      .from('pessoas')
      .select(`
        id, nome, telefone, email, sexo, ativo, cpf, data_nascimento,
        cep, endereco_completo,
        faixas_etarias (id, nome),
        tipos_pessoas (id, nome),
        pessoas_cargos (id_cargo, cargos (id, nome))
      `)
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .order('nome');

    if (busca) {
      query = query.ilike('nome', `%${busca}%`);
    }

    const { data, error } = await query;
    if (error) return { error: error.message };
    return { success: true, data: data ?? [] };
  }

  async buscarPorId(pessoaId: string, user: RequestUser): Promise<ServiceResult<unknown>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('pessoas')
      .select(`
        id, nome, telefone, email, sexo, ativo, cpf, data_nascimento,
        cep, endereco_completo, latitude, longitude,
        faixas_etarias (id, nome),
        tipos_pessoas (id, nome),
        pessoas_cargos (id_cargo, cargos (id, nome)),
        membros_celula (id, excluido, celulas (id, nome)),
        membros_area (id, excluido, areas (id, nome))
      `)
      .eq('id', pessoaId)
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .single();

    if (error || !data) return { error: error?.message ?? 'Pessoa não encontrada' };
    return { success: true, data };
  }

  async atualizarInfo(
    pessoaId: string,
    dto: AtualizarInfoPessoaDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const db = this.supabase.adminClient();

    const updateObj: Record<string, unknown> = {};
    if (dto.nome !== undefined) updateObj.nome = dto.nome;
    if (dto.telefone !== undefined) updateObj.telefone = dto.telefone;
    if (dto.email !== undefined) updateObj.email = dto.email;
    if (dto.cpf !== undefined) updateObj.cpf = dto.cpf;
    if (dto.data_nascimento !== undefined) updateObj.data_nascimento = dto.data_nascimento;
    if (dto.sexo !== undefined) updateObj.sexo = dto.sexo;
    if (dto.id_faixa_etaria !== undefined) updateObj.id_faixa_etaria = dto.id_faixa_etaria;
    if (dto.id_tipo_pessoa !== undefined) updateObj.id_tipo_pessoa = dto.id_tipo_pessoa;

    if (Object.keys(updateObj).length > 0) {
      const { error: pessoaError } = await db
        .from('pessoas')
        .update(updateObj)
        .eq('id', pessoaId)
        .eq('id_igreja', user.igrejaId);

      if (pessoaError) {
        return { error: pessoaError.message };
      }
    }

    if (dto.id_cargo !== undefined) {
      const now = new Date().toISOString();

      const { error: softDeleteError } = await db
        .from('pessoas_cargos')
        .update({ excluido: true, data_exclusao: now })
        .eq('id_pessoa', pessoaId)
        .eq('excluido', false);

      if (softDeleteError) {
        return { error: softDeleteError.message };
      }

      const { error: insertCargoError } = await db
        .from('pessoas_cargos')
        .insert({ id_pessoa: pessoaId, id_cargo: dto.id_cargo });

      if (insertCargoError) {
        return { error: insertCargoError.message };
      }
    }

    return { success: true };
  }

  async toggleAtivo(pessoaId: string, user: RequestUser): Promise<ServiceResult> {
    const db = this.supabase.adminClient();

    const { data: pessoa, error: fetchError } = await db
      .from('pessoas')
      .select('ativo')
      .eq('id', pessoaId)
      .eq('id_igreja', user.igrejaId)
      .single();

    if (fetchError || !pessoa) {
      return { error: fetchError?.message ?? 'Pessoa não encontrada' };
    }

    const { error: updateError } = await db
      .from('pessoas')
      .update({ ativo: !pessoa.ativo })
      .eq('id', pessoaId)
      .eq('id_igreja', user.igrejaId);

    if (updateError) {
      return { error: updateError.message };
    }

    return { success: true };
  }

  async gerenciarAcesso(
    pessoaId: string,
    dto: GerenciarAcessoDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const db = this.supabase.adminClient();

    const { data: usuario, error: fetchError } = await db
      .from('usuarios')
      .select('id')
      .eq('id_pessoa', pessoaId)
      .single();

    if (fetchError || !usuario) {
      return { error: fetchError?.message ?? 'Usuário não encontrado para esta pessoa' };
    }

    const { error: updateError } = await db
      .from('usuarios')
      .update({ nivel_acesso: dto.nivel_acesso })
      .eq('id_pessoa', pessoaId);

    if (updateError) {
      return { error: updateError.message };
    }

    return { success: true };
  }

  async concederAcesso(
    pessoaId: string,
    dto: ConcederAcessoDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const db = this.supabase.adminClient();

    const { data: inviteData, error: inviteError } =
      await db.auth.admin.inviteUserByEmail(dto.email);

    if (inviteError || !inviteData?.user) {
      return { error: inviteError?.message ?? 'Erro ao convidar usuário' };
    }

    const { error: insertError } = await db.from('usuarios').insert({
      id: inviteData.user.id,
      id_igreja: user.igrejaId,
      id_pessoa: pessoaId,
      nivel_acesso: dto.nivel_acesso,
    });

    if (insertError) {
      return { error: insertError.message };
    }

    return { success: true };
  }

  async atualizarEndereco(
    pessoaId: string,
    dto: AtualizarEnderecoDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const update: Record<string, unknown> = {};
    if (dto.cep !== undefined) update.cep = dto.cep;
    if (dto.endereco_completo !== undefined) update.endereco_completo = dto.endereco_completo;
    if (dto.latitude !== undefined) update.latitude = dto.latitude;
    if (dto.longitude !== undefined) update.longitude = dto.longitude;

    const { error } = await this.supabase
      .adminClient()
      .from('pessoas')
      .update(update)
      .eq('id', pessoaId)
      .eq('id_igreja', user.igrejaId);

    if (error) {
      return { error: error.message };
    }

    return { success: true };
  }

  async excluir(pessoaId: string, user: RequestUser): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('pessoas')
      .update({
        excluido: true,
        data_exclusao: new Date().toISOString(),
      })
      .eq('id', pessoaId)
      .eq('id_igreja', user.igrejaId);

    if (error) {
      return { error: error.message };
    }

    return { success: true };
  }

  async excluirMembroCelula(
    membroId: string,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('membros_celula')
      .update({
        excluido: true,
        data_exclusao: new Date().toISOString(),
      })
      .eq('id', membroId);

    if (error) {
      return { error: error.message };
    }

    return { success: true };
  }
}
