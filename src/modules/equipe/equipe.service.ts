import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { RequestUser } from '../../common/types/auth.types';
import { CadastrarMembroEquipeDto, EditarMembroEquipeDto } from './equipe.dto';

type SuccessResponse<T = undefined> = T extends undefined
  ? { success: true }
  : { success: true; data: T };

type ErrorResponse = { error: string };

type ServiceResult<T = undefined> = SuccessResponse<T> | ErrorResponse;

@Injectable()
export class EquipeService {
  constructor(private readonly supabase: SupabaseService) {}

  async listar(user: RequestUser): Promise<ServiceResult<unknown[]>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('pessoas')
      .select(`
        id, nome, telefone, email, sexo, ativo,
        pessoas_cargos (id_cargo, cargos (id, nome)),
        usuarios (id, nivel_acesso)
      `)
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .not('usuarios', 'is', null)
      .order('nome');

    if (error) return { error: error.message };
    return { success: true, data: data ?? [] };
  }

  async cadastrar(
    dto: CadastrarMembroEquipeDto,
    user: RequestUser,
  ): Promise<ServiceResult<{ id: string }>> {
    const { data: pessoa, error: pessoaError } = await this.supabase
      .adminClient()
      .from('pessoas')
      .insert({
        nome: dto.nome,
        telefone: dto.telefone,
        email: dto.email,
        id_igreja: user.igrejaId,
        ativo: true,
      })
      .select('id')
      .single();

    if (pessoaError || !pessoa) {
      return { error: pessoaError?.message ?? 'Erro ao cadastrar membro' };
    }

    if (dto.id_cargo) {
      const { error: cargoError } = await this.supabase
        .adminClient()
        .from('pessoas_cargos')
        .insert({ id_pessoa: pessoa.id, id_cargo: dto.id_cargo });

      if (cargoError) {
        return { error: cargoError.message };
      }
    }

    if (dto.liberar_acesso && dto.email) {
      const { data: invite, error: inviteError } = await this.supabase
        .adminClient()
        .auth.admin.inviteUserByEmail(dto.email, {
          data: { nome: dto.nome },
        });

      if (!inviteError && invite?.user) {
        const { error: usuarioError } = await this.supabase
          .adminClient()
          .from('usuarios')
          .insert({
            id: invite.user.id,
            id_igreja: user.igrejaId,
            id_pessoa: pessoa.id,
            nivel_acesso: dto.nivel_acesso ?? 'membro',
          });

        if (usuarioError) {
          return { error: usuarioError.message };
        }
      }
    }

    return { success: true, data: { id: pessoa.id } };
  }

  async editar(
    pessoaId: string,
    dto: EditarMembroEquipeDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const updateObj: Record<string, unknown> = {};

    if (dto.nome !== undefined) updateObj.nome = dto.nome;
    if (dto.telefone !== undefined) updateObj.telefone = dto.telefone;
    if (dto.email !== undefined) updateObj.email = dto.email;

    if (Object.keys(updateObj).length > 0) {
      const { error: pessoaError } = await this.supabase
        .adminClient()
        .from('pessoas')
        .update(updateObj)
        .eq('id', pessoaId)
        .eq('id_igreja', user.igrejaId);

      if (pessoaError) {
        return { error: pessoaError.message };
      }
    }

    if (dto.id_cargo !== undefined) {
      const { error: softDeleteError } = await this.supabase
        .adminClient()
        .from('pessoas_cargos')
        .update({
          excluido: true,
          data_exclusao: new Date().toISOString(),
        })
        .eq('id_pessoa', pessoaId)
        .eq('excluido', false);

      if (softDeleteError) {
        return { error: softDeleteError.message };
      }

      const { error: insertError } = await this.supabase
        .adminClient()
        .from('pessoas_cargos')
        .insert({ id_pessoa: pessoaId, id_cargo: dto.id_cargo });

      if (insertError) {
        return { error: insertError.message };
      }
    }

    return { success: true };
  }

  async toggleAtivo(
    pessoaId: string,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const { data: pessoa, error: fetchError } = await this.supabase
      .adminClient()
      .from('pessoas')
      .select('ativo')
      .eq('id', pessoaId)
      .eq('id_igreja', user.igrejaId)
      .single();

    if (fetchError || !pessoa) {
      return { error: fetchError?.message ?? 'Membro não encontrado' };
    }

    const { error } = await this.supabase
      .adminClient()
      .from('pessoas')
      .update({ ativo: !pessoa.ativo })
      .eq('id', pessoaId)
      .eq('id_igreja', user.igrejaId);

    if (error) {
      return { error: error.message };
    }

    return { success: true };
  }
}
