import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { RequestUser } from '../../common/types/auth.types';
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

type ServiceResult<T = undefined> =
  | (T extends undefined ? { success: true } : { success: true; data: T })
  | { error: string };

const softDelete = () => ({ excluido: true, data_exclusao: new Date().toISOString() });

@Injectable()
export class DepartamentosService {
  constructor(private readonly supabase: SupabaseService) {}

  // ─── Departamentos ───────────────────────────────────────────────────────────

  async cadastrarDepartamento(
    dto: CadastrarDepartamentoDto,
    user: RequestUser,
  ): Promise<ServiceResult<unknown>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('departamentos')
      .insert({
        nome: dto.nome,
        id_lider: dto.id_lider ?? null,
        id_lider2: dto.id_lider2 ?? null,
        id_igreja: user.igrejaId,
        ativo: true,
      })
      .select()
      .single();

    if (error) return { error: error.message };
    return { success: true, data };
  }

  async editarDepartamento(
    id: string,
    dto: EditarDepartamentoDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const update: Record<string, unknown> = {};
    if (dto.nome !== undefined) update.nome = dto.nome;
    if (dto.id_lider !== undefined) update.id_lider = dto.id_lider;
    if (dto.id_lider2 !== undefined) update.id_lider2 = dto.id_lider2;

    const { error } = await this.supabase
      .adminClient()
      .from('departamentos')
      .update(update)
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async excluirDepartamento(
    id: string,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('departamentos')
      .update(softDelete())
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async toggleAtivoDepartamento(
    id: string,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const db = this.supabase.adminClient();

    const { data, error: fetchError } = await db
      .from('departamentos')
      .select('ativo')
      .eq('id', id)
      .eq('id_igreja', user.igrejaId)
      .single();

    if (fetchError || !data) {
      return { error: fetchError?.message ?? 'Departamento não encontrado' };
    }

    const { error } = await db
      .from('departamentos')
      .update({ ativo: !data.ativo })
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  // ─── Areas ───────────────────────────────────────────────────────────────────

  async cadastrarArea(
    dto: CadastrarAreaDto,
    user: RequestUser,
  ): Promise<ServiceResult<unknown>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('areas')
      .insert({
        nome: dto.nome,
        id_departamento: dto.id_departamento,
        id_lider: dto.id_lider ?? null,
        id_lider2: dto.id_lider2 ?? null,
        id_igreja: user.igrejaId,
        ativo: true,
      })
      .select()
      .single();

    if (error) return { error: error.message };
    return { success: true, data };
  }

  async editarArea(
    id: string,
    dto: EditarAreaDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const update: Record<string, unknown> = {};
    if (dto.nome !== undefined) update.nome = dto.nome;
    if (dto.id_lider !== undefined) update.id_lider = dto.id_lider;
    if (dto.id_lider2 !== undefined) update.id_lider2 = dto.id_lider2;

    const { error } = await this.supabase
      .adminClient()
      .from('areas')
      .update(update)
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async excluirArea(id: string, user: RequestUser): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('areas')
      .update(softDelete())
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async toggleAtivoArea(id: string, user: RequestUser): Promise<ServiceResult> {
    const db = this.supabase.adminClient();

    const { data, error: fetchError } = await db
      .from('areas')
      .select('ativo')
      .eq('id', id)
      .eq('id_igreja', user.igrejaId)
      .single();

    if (fetchError || !data) {
      return { error: fetchError?.message ?? 'Área não encontrada' };
    }

    const { error } = await db
      .from('areas')
      .update({ ativo: !data.ativo })
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  // ─── Funcoes Area ─────────────────────────────────────────────────────────────

  async cadastrarFuncao(
    dto: CadastrarFuncaoAreaDto,
    user: RequestUser,
  ): Promise<ServiceResult<unknown>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('funcoes_area')
      .insert({
        nome: dto.nome,
        id_area: dto.id_area,
        id_igreja: user.igrejaId,
      })
      .select()
      .single();

    if (error) return { error: error.message };
    return { success: true, data };
  }

  async editarFuncao(
    id: string,
    dto: EditarFuncaoAreaDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const update: Record<string, unknown> = {};
    if (dto.nome !== undefined) update.nome = dto.nome;

    const { error } = await this.supabase
      .adminClient()
      .from('funcoes_area')
      .update(update)
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async excluirFuncao(id: string, user: RequestUser): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('funcoes_area')
      .update(softDelete())
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  // ─── Membros Area ─────────────────────────────────────────────────────────────

  async cadastrarMembroArea(
    dto: CadastrarMembroAreaDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const db = this.supabase.adminClient();

    const { data: membro, error: membroError } = await db
      .from('membros_area')
      .insert({
        id_pessoa: dto.id_pessoa,
        id_area: dto.id_area,
        id_igreja: user.igrejaId,
        id_usuario_alteracao: user.userId,
      })
      .select('id')
      .single();

    if (membroError || !membro) {
      return { error: membroError?.message ?? 'Erro ao cadastrar membro na área' };
    }

    if (dto.funcao_ids && dto.funcao_ids.length > 0) {
      const funcoes = dto.funcao_ids.map((id_funcoes_area) => ({
        id_membros_area: membro.id,
        id_funcoes_area,
      }));

      const { error: funcoesError } = await db
        .from('membros_area_funcoes')
        .insert(funcoes);

      if (funcoesError) return { error: funcoesError.message };
    }

    return { success: true };
  }

  async editarMembroArea(
    membroId: string,
    dto: EditarMembroAreaDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const db = this.supabase.adminClient();

    const { error: deleteError } = await db
      .from('membros_area_funcoes')
      .delete()
      .eq('id_membros_area', membroId);

    if (deleteError) return { error: deleteError.message };

    if (dto.funcao_ids && dto.funcao_ids.length > 0) {
      const funcoes = dto.funcao_ids.map((id_funcoes_area) => ({
        id_membros_area: membroId,
        id_funcoes_area,
      }));

      const { error: insertError } = await db
        .from('membros_area_funcoes')
        .insert(funcoes);

      if (insertError) return { error: insertError.message };
    }

    await db
      .from('membros_area')
      .update({ id_usuario_alteracao: user.userId })
      .eq('id', membroId);

    return { success: true };
  }

  async excluirMembroArea(
    membroId: string,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('membros_area')
      .update({
        ...softDelete(),
        id_usuario_alteracao: user.userId,
      })
      .eq('id', membroId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async listarDepartamentos(user: RequestUser): Promise<ServiceResult<unknown[]>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('departamentos')
      .select(`
        id, nome, ativo,
        id_lider, id_lider2,
        areas (id, nome, ativo)
      `)
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .order('nome');

    if (error) return { error: error.message };
    return { success: true, data: data ?? [] };
  }

  async buscarDepartamentoPorId(id: string, user: RequestUser): Promise<ServiceResult<unknown>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('departamentos')
      .select(`
        id, nome, ativo, id_lider, id_lider2,
        areas (
          id, nome, ativo, id_lider, id_lider2,
          funcoes_area (id, nome),
          membros_area (
            id, excluido,
            pessoas (id, nome, telefone),
            membros_area_funcoes (id, funcoes_area (id, nome))
          )
        )
      `)
      .eq('id', id)
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .single();

    if (error || !data) return { error: error?.message ?? 'Departamento não encontrado' };
    return { success: true, data };
  }

  async listarAreas(user: RequestUser): Promise<ServiceResult<unknown[]>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('areas')
      .select(`
        id, nome, ativo, id_lider, id_lider2,
        departamentos (id, nome),
        funcoes_area (id, nome)
      `)
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .order('nome');

    if (error) return { error: error.message };
    return { success: true, data: data ?? [] };
  }
}
