import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { RequestUser } from '../../common/types/auth.types';
import {
  AtualizarEnderecoVisitanteDto,
  CadastrarVisitanteDto,
  EditarVisitanteDto,
  MoverVisitanteDto,
  RegistrarInteracaoDto,
} from './visitantes.dto';

type ServiceResult<T = undefined> =
  | (T extends undefined ? { success: true } : { success: true; data: T })
  | { error: string };

@Injectable()
export class VisitantesService {
  constructor(private readonly supabase: SupabaseService) {}

  async listar(user: RequestUser): Promise<ServiceResult<unknown[]>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('cartao_consolidacao')
      .select(`
        id,
        obs,
        ja_cristao,
        tempo_cristao,
        id_responsavel,
        id_celula_vinculo,
        id_org_vinculo,
        id_dpto_vinculo,
        criado_em,
        pessoas (id, nome, telefone, sexo, ativo),
        etapas_consolidacao (id, nome, cor, ordem)
      `)
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .order('criado_em', { ascending: false });

    if (error) return { error: error.message };
    return { success: true, data: data ?? [] };
  }

  async buscarPorId(cartaoId: string, user: RequestUser): Promise<ServiceResult<unknown>> {
    const { data, error } = await this.supabase
      .adminClient()
      .from('cartao_consolidacao')
      .select(`
        id,
        obs,
        ja_cristao,
        tempo_cristao,
        id_responsavel,
        id_celula_vinculo,
        id_org_vinculo,
        id_dpto_vinculo,
        pessoas (id, nome, telefone, sexo, email, cep, endereco_completo, ativo),
        etapas_consolidacao (id, nome, cor, ordem),
        historico_consolidacao (id, tipo_registro, texto, criado_em, id_autor)
      `)
      .eq('id', cartaoId)
      .eq('id_igreja', user.igrejaId)
      .eq('excluido', false)
      .single();

    if (error || !data) return { error: error?.message ?? 'Cartão não encontrado' };
    return { success: true, data };
  }

  async cadastrar(
    dto: CadastrarVisitanteDto,
    user: RequestUser,
  ): Promise<ServiceResult<{ cartaoId: number }>> {
    const db = this.supabase.adminClient();

    const { data: primeiraEtapa, error: etapaError } = await db
      .from('etapas_consolidacao')
      .select('id')
      .eq('id_igreja', user.igrejaId)
      .eq('ativo', true)
      .eq('excluido', false)
      .order('ordem')
      .limit(1)
      .single();

    if (etapaError || !primeiraEtapa) {
      return { error: 'Nenhuma etapa ativa encontrada para esta igreja' };
    }

    const { data: pessoa, error: pessoaError } = await db
      .from('pessoas')
      .insert({
        nome: dto.nome_completo,
        telefone: dto.telefone ?? null,
        sexo: dto.sexo ?? null,
        id_faixa_etaria: dto.id_faixa_etaria ?? null,
        id_igreja: user.igrejaId,
        ativo: true,
      })
      .select('id')
      .single();

    if (pessoaError || !pessoa) {
      return { error: pessoaError?.message ?? 'Erro ao criar pessoa' };
    }

    const { data: cartao, error: cartaoError } = await db
      .from('cartao_consolidacao')
      .insert({
        id_pessoa: pessoa.id,
        id_etapa: primeiraEtapa.id,
        id_responsavel: dto.id_responsavel ?? null,
        obs: dto.obs ?? null,
        ja_cristao: dto.ja_cristao ?? null,
        tempo_cristao: dto.tempo_cristao ?? null,
        id_igreja: user.igrejaId,
        id_usuario_alteracao: user.userId,
      })
      .select('id')
      .single();

    if (cartaoError || !cartao) {
      return { error: cartaoError?.message ?? 'Erro ao criar cartão de consolidação' };
    }

    await db.from('historico_consolidacao').insert({
      id_cartao_consolidacao: cartao.id,
      id_autor: user.userId,
      id_igreja: user.igrejaId,
      tipo_registro: 'cadastro',
      texto: 'Visitante cadastrado',
    });

    return { success: true, data: { cartaoId: cartao.id } };
  }

  async editar(
    cartaoId: string,
    dto: EditarVisitanteDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const db = this.supabase.adminClient();

    const { data: cartao, error: cartaoFetchError } = await db
      .from('cartao_consolidacao')
      .select('id_pessoa, obs')
      .eq('id', cartaoId)
      .eq('id_igreja', user.igrejaId)
      .single();

    if (cartaoFetchError || !cartao) {
      return { error: cartaoFetchError?.message ?? 'Cartão não encontrado' };
    }

    const pessoaUpdate: Record<string, unknown> = {};
    if (dto.nome_completo !== undefined) pessoaUpdate.nome = dto.nome_completo;
    if (dto.telefone !== undefined) pessoaUpdate.telefone = dto.telefone;

    if (Object.keys(pessoaUpdate).length > 0) {
      const { error } = await db.from('pessoas').update(pessoaUpdate).eq('id', cartao.id_pessoa);
      if (error) return { error: error.message };
    }

    const cartaoUpdate: Record<string, unknown> = { id_usuario_alteracao: user.userId };
    if (dto.id_responsavel !== undefined) cartaoUpdate.id_responsavel = dto.id_responsavel;
    if (dto.obs !== undefined) cartaoUpdate.obs = dto.obs;

    const { error: cartaoUpdateError } = await db
      .from('cartao_consolidacao')
      .update(cartaoUpdate)
      .eq('id', cartaoId);

    if (cartaoUpdateError) return { error: cartaoUpdateError.message };

    if (dto.obs !== undefined && dto.obs !== cartao.obs) {
      await db.from('historico_consolidacao').insert({
        id_cartao_consolidacao: cartaoId,
        id_autor: user.userId,
        id_igreja: user.igrejaId,
        tipo_registro: 'outro',
        texto: `Observação atualizada: ${dto.obs}`,
      });
    }

    return { success: true };
  }

  async mover(
    cartaoId: string,
    dto: MoverVisitanteDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const db = this.supabase.adminClient();

    const { data: cartao, error: cartaoFetchError } = await db
      .from('cartao_consolidacao')
      .select('id_pessoa, id_etapa, etapas_consolidacao(nome)')
      .eq('id', cartaoId)
      .eq('id_igreja', user.igrejaId)
      .single();

    if (cartaoFetchError || !cartao) {
      return { error: cartaoFetchError?.message ?? 'Cartão não encontrado' };
    }

    const { data: novaEtapa, error: novaEtapaError } = await db
      .from('etapas_consolidacao')
      .select('id, nome, vinculo')
      .eq('id', dto.id_etapa)
      .single();

    if (novaEtapaError || !novaEtapa) {
      return { error: novaEtapaError?.message ?? 'Etapa de destino não encontrada' };
    }

    const etapaAntigaNome = (cartao.etapas_consolidacao as { nome?: string } | null)?.nome ?? '';
    const etapaNovaNome = novaEtapa.nome ?? '';

    const { error: cartaoUpdateError } = await db
      .from('cartao_consolidacao')
      .update({
        id_etapa: dto.id_etapa,
        id_celula_vinculo: dto.id_celula_vinculo ?? null,
        id_org_vinculo: dto.id_org_vinculo ?? null,
        id_dpto_vinculo: dto.id_dpto_vinculo ?? null,
        id_usuario_alteracao: user.userId,
      })
      .eq('id', cartaoId);

    if (cartaoUpdateError) return { error: cartaoUpdateError.message };

    if (novaEtapa.nome === 'Inativo') {
      await db.from('pessoas').update({ ativo: false }).eq('id', cartao.id_pessoa);
    } else if (etapaAntigaNome === 'Inativo') {
      await db.from('pessoas').update({ ativo: true }).eq('id', cartao.id_pessoa);
    }

    if (novaEtapa.vinculo) {
      if (dto.id_celula_vinculo) {
        const { data: existente } = await db
          .from('membros_celula')
          .select('id')
          .eq('id_pessoa', cartao.id_pessoa)
          .eq('id_celula', dto.id_celula_vinculo)
          .eq('excluido', false)
          .maybeSingle();

        if (!existente) {
          await db.from('membros_celula').insert({
            id_pessoa: cartao.id_pessoa,
            id_celula: dto.id_celula_vinculo,
            id_igreja: user.igrejaId,
            id_usuario_alteracao: user.userId,
          });
        }
      } else if (dto.id_org_vinculo) {
        const { data: existente } = await db
          .from('membros_organizacao')
          .select('id')
          .eq('id_pessoa', cartao.id_pessoa)
          .eq('id_organizacao', dto.id_org_vinculo)
          .eq('excluido', false)
          .maybeSingle();

        if (!existente) {
          await db.from('membros_organizacao').insert({
            id_pessoa: cartao.id_pessoa,
            id_organizacao: dto.id_org_vinculo,
            id_igreja: user.igrejaId,
            id_usuario_alteracao: user.userId,
          });
        }
      }
    }

    await db.from('historico_consolidacao').insert({
      id_cartao_consolidacao: cartaoId,
      id_autor: user.userId,
      id_igreja: user.igrejaId,
      tipo_registro: 'mudanca_etapa',
      texto: `Movido de "${etapaAntigaNome}" para "${etapaNovaNome}"`,
    });

    return { success: true };
  }

  async registrarInteracao(
    cartaoId: string,
    dto: RegistrarInteracaoDto,
    user: RequestUser,
  ): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('historico_consolidacao')
      .insert({
        id_cartao_consolidacao: cartaoId,
        id_autor: user.userId,
        id_igreja: user.igrejaId,
        tipo_registro: dto.tipo_registro,
        texto: dto.texto ?? null,
      });

    if (error) return { error: error.message };
    return { success: true };
  }

  async excluir(cartaoId: string, user: RequestUser): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .from('cartao_consolidacao')
      .update({
        excluido: true,
        data_exclusao: new Date().toISOString(),
        id_usuario_alteracao: user.userId,
      })
      .eq('id', cartaoId)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }

  async atualizarEndereco(
    id: string,
    dto: AtualizarEnderecoVisitanteDto,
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
      .eq('id', id)
      .eq('id_igreja', user.igrejaId);

    if (error) return { error: error.message };
    return { success: true };
  }
}
