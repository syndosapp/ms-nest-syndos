import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { RequestUser } from '../../common/types/auth.types';
import { AtualizarPerfilDto, AlterarSenhaDto } from './perfil.dto';

type ServiceResult<T = undefined> =
  | (T extends undefined ? { success: true } : { success: true; data: T })
  | { error: string };

@Injectable()
export class PerfilService {
  constructor(private readonly supabase: SupabaseService) {}

  async atualizarPerfil(
    dto: AtualizarPerfilDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    if (!user.pessoaId) {
      return { error: 'Perfil não encontrado' };
    }

    const update: Record<string, unknown> = {};
    if (dto.nome !== undefined) update.nome = dto.nome;
    if (dto.telefone !== undefined) update.telefone = dto.telefone;
    if (dto.cpf !== undefined) update.cpf = dto.cpf;
    if (dto.data_nascimento !== undefined) update.data_nascimento = dto.data_nascimento;
    if (dto.sexo !== undefined) update.sexo = dto.sexo;
    if (dto.id_faixa_etaria !== undefined) update.id_faixa_etaria = dto.id_faixa_etaria;
    if (dto.id_tipo_pessoa !== undefined) update.id_tipo_pessoa = dto.id_tipo_pessoa;

    const { error } = await this.supabase
      .adminClient()
      .from('pessoas')
      .update(update)
      .eq('id', user.pessoaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async getPerfil(user: RequestUser): Promise<ServiceResult<unknown>> {
    if (!user.pessoaId) return { error: 'Perfil não encontrado' };

    const { data, error } = await this.supabase
      .adminClient()
      .from('pessoas')
      .select(`
        id, nome, telefone, email, cpf, data_nascimento, sexo,
        cep, endereco_completo,
        faixas_etarias (id, nome),
        tipos_pessoas (id, nome)
      `)
      .eq('id', user.pessoaId)
      .single();

    if (error || !data) return { error: error?.message ?? 'Perfil não encontrado' };
    return { success: true, data };
  }

  async alterarSenha(
    dto: AlterarSenhaDto,
    token: string,
    user: RequestUser,
  ): Promise<ServiceResult> {
    if (dto.nova_senha !== dto.confirmacao) {
      return { error: 'Senhas não coincidem' };
    }

    const { error: signInError } = await this.supabase
      .client()
      .auth.signInWithPassword({
        email: user.email,
        password: dto.senha_anterior,
      });

    if (signInError) {
      return { error: 'Senha atual incorreta' };
    }

    const { error: updateError } = await this.supabase
      .clientWithToken(token)
      .auth.updateUser({ password: dto.nova_senha });

    if (updateError) return { error: updateError.message };
    return { success: true };
  }
}
