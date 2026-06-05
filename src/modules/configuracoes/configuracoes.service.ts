import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { RequestUser } from '../../common/types/auth.types';
import {
  NomeDto,
  CriarEtapaDto,
  EditarEtapaDto,
  ReordenarEtapasDto,
  AtualizarIgrejaDto,
  AtualizarCelulasConfigDto,
} from './configuracoes.dto';

type ServiceResult<T = undefined> =
  | (T extends undefined ? { success: true } : { success: true; data: T })
  | { error: string };

const softDelete = () => ({ excluido: true, data_exclusao: new Date().toISOString() });

@Injectable()
export class ConfiguracoesService {
  constructor(private readonly supabase: SupabaseService) {}

  // ─── Cargos ───────────────────────────────────────────────────────────────────

  async criarCargo(
    dto: NomeDto,
    user: RequestUser,
  ): Promise<ServiceResult<unknown>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('cargos')
      .insert({ nome: dto.nome, id_igreja: user.igrejaId })
      .select()
      .single();

    if (error) return { error: error.message };
    return { success: true, data };
  }

  async editarCargo(
    id: string,
    dto: NomeDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('cargos')
      .update({ nome: dto.nome })
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async excluirCargo(id: string, user: RequestUser): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('cargos')
      .update(softDelete())
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  // ─── Faixas Etárias ───────────────────────────────────────────────────────────

  async criarFaixaEtaria(
    dto: NomeDto,
    user: RequestUser,
  ): Promise<ServiceResult<unknown>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('faixas_etarias')
      .insert({ nome: dto.nome, id_igreja: user.igrejaId })
      .select()
      .single();

    if (error) return { error: error.message };
    return { success: true, data };
  }

  async editarFaixaEtaria(
    id: string,
    dto: NomeDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('faixas_etarias')
      .update({ nome: dto.nome })
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async excluirFaixaEtaria(
    id: string,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('faixas_etarias')
      .update(softDelete())
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  // ─── Tipos Pessoas ────────────────────────────────────────────────────────────

  async criarTipoPessoa(
    dto: NomeDto,
    user: RequestUser,
  ): Promise<ServiceResult<unknown>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('tipos_pessoas')
      .insert({ nome: dto.nome, id_igreja: user.igrejaId })
      .select()
      .single();

    if (error) return { error: error.message };
    return { success: true, data };
  }

  async editarTipoPessoa(
    id: string,
    dto: NomeDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('tipos_pessoas')
      .update({ nome: dto.nome })
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async excluirTipoPessoa(
    id: string,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('tipos_pessoas')
      .update(softDelete())
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  // ─── Funções Célula ───────────────────────────────────────────────────────────

  async criarFuncaoCelula(
    dto: NomeDto,
    user: RequestUser,
  ): Promise<ServiceResult<unknown>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('funcoes_celula')
      .insert({ nome: dto.nome, id_igreja: user.igrejaId })
      .select()
      .single();

    if (error) return { error: error.message };
    return { success: true, data };
  }

  async editarFuncaoCelula(
    id: string,
    dto: NomeDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('funcoes_celula')
      .update({ nome: dto.nome })
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async excluirFuncaoCelula(
    id: string,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('funcoes_celula')
      .update(softDelete())
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  // ─── Etapas Consolidação ──────────────────────────────────────────────────────

  async criarEtapa(
    dto: CriarEtapaDto,
    user: RequestUser,
  ): Promise<ServiceResult<unknown>> {
    const db = this.supabase.adminClient();

    const { count } = await db
      .from('etapas_consolidacao')
      .select('id', { count: 'exact', head: true })
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false);

    const proximaOrdem = String((count ?? 0) + 1);

    const { data, error } = await db
      .from('etapas_consolidacao')
      .insert({
        nome: dto.nome,
        cor: dto.cor ?? null,
        id_area: dto.id_area ?? null,
        vinculo: dto.vinculo ?? false,
        id_igreja: user.igrejaId,
        ativo: true,
        ordem: proximaOrdem,
      })
      .select()
      .single();

    if (error) return { error: error.message };
    return { success: true, data };
  }

  async editarEtapa(
    id: string,
    dto: EditarEtapaDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const update: Record<string, unknown> = {};
    if (dto.nome !== undefined) update.nome = dto.nome;
    if (dto.cor !== undefined) update.cor = dto.cor;
    if (dto.id_area !== undefined) update.id_area = dto.id_area;
    if (dto.vinculo !== undefined) update.vinculo = dto.vinculo;

    const { error } = await this.supabase
      .adminClient()
      .from('etapas_consolidacao')
      .update(update)
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async excluirEtapa(id: string, user: RequestUser): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('etapas_consolidacao')
      .update(softDelete())
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async toggleEtapa(id: string, user: RequestUser): Promise<ServiceResult> {
    const db = this.supabase.adminClient();

    const { data, error: fetchError } = await db
      .from('etapas_consolidacao')
      .select('ativo')
      .eq('id', id)
      .eq('id_igreja', user.igrejaId)
      .single();

    if (fetchError || !data) {
      return { error: fetchError?.message ?? 'Etapa não encontrada' };
    }

    const { error } = await db
      .from('etapas_consolidacao')
      .update({ ativo: !data.ativo })
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async reordenarEtapas(
    dto: ReordenarEtapasDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const db = this.supabase.adminClient();

    for (const item of dto.ordem) {
      const { error } = await db
        .from('etapas_consolidacao')
        .update({ ordem: String(item.ordem) })
        .eq('id', item.id)
        .eq('id_igreja', user.igrejaId);

      if (error) return { error: error.message };
    }

    return { success: true };
  }

  // ─── Igreja ───────────────────────────────────────────────────────────────────

  async atualizarIgreja(
    dto: AtualizarIgrejaDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const update: Record<string, unknown> = {};
    if (dto.nome !== undefined) update.nome = dto.nome;
    if (dto.cnpj !== undefined) update.cnpj = dto.cnpj;

    const { error } = await this.supabase
      .adminClient()
      .from('igrejas')
      .update(update)
      .eq('id', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async atualizarCelulasConfig(
    dto: AtualizarCelulasConfigDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const update: Record<string, unknown> = {};
    if (dto.modelo_celula !== undefined) update.modelo_celula = dto.modelo_celula;
    if (dto.nome_celula_singular !== undefined) update.nome_celula_singular = dto.nome_celula_singular;
    if (dto.nome_celula_plural !== undefined) update.nome_celula_plural = dto.nome_celula_plural;

    const { error } = await this.supabase
      .adminClient()
      .from('igrejas')
      .update(update)
      .eq('id', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async listarCargos(user: RequestUser): Promise<ServiceResult<unknown[]>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('cargos')
      .select('id, nome')
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .order('nome');

    if (error) return { error: error.message };
    return { success: true, data: data ?? [] };
  }

  async listarFaixasEtarias(user: RequestUser): Promise<ServiceResult<unknown[]>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('faixas_etarias')
      .select('id, nome')
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .order('nome');

    if (error) return { error: error.message };
    return { success: true, data: data ?? [] };
  }

  async listarTiposPessoas(user: RequestUser): Promise<ServiceResult<unknown[]>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('tipos_pessoas')
      .select('id, nome')
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .order('nome');

    if (error) return { error: error.message };
    return { success: true, data: data ?? [] };
  }

  async listarFuncoesCelula(user: RequestUser): Promise<ServiceResult<unknown[]>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('funcoes_celula')
      .select('id, nome')
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .order('nome');

    if (error) return { error: error.message };
    return { success: true, data: data ?? [] };
  }

  async listarEtapas(user: RequestUser): Promise<ServiceResult<unknown[]>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('etapas_consolidacao')
      .select('id, nome, cor, ordem, ativo, vinculo, id_area')
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .order('ordem');

    if (error) return { error: error.message };
    return { success: true, data: data ?? [] };
  }

  async getConfigIgreja(user: RequestUser): Promise<ServiceResult<unknown>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('igrejas')
      .select('id, nome, cnpj, modelo_celula, nome_celula_singular, nome_celula_plural')
      .eq('id', user.igrejaId)
      .single();

    if (error || !data) return { error: error?.message ?? 'Igreja não encontrada' };
    return { success: true, data };
  }
}
