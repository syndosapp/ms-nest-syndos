import { Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from '../../supabase/supabase.service';
import { CriarIgrejaDto } from './onboarding.dto';

type ServiceResult = { success: true } | { error: string };

@Injectable()
export class OnboardingService {
  constructor(private readonly supabase: SupabaseService) {}

  async criarIgreja(dto: CriarIgrejaDto, userId: string): Promise<ServiceResult> {
    const db: SupabaseClient = this.supabase.adminClient();

    // 1. Criar igreja
    const { data: igreja, error: igrejaError } = await db
      .from('igrejas')
      .insert({
        nome: dto.nome,
        modelo_celula: dto.modelo_celula,
        nome_celula_singular: dto.nome_celula_singular,
        nome_celula_plural: dto.nome_celula_plural,
        cnpj: dto.cnpj || null,
      })
      .select('id')
      .single();

    if (igrejaError) {
      return { error: 'Erro ao criar igreja' };
    }

    const igrejaId: string = igreja.id;

    // 2. Criar pessoa admin (o usuário atual)
    const { data: pessoaAdmin, error: pessoaAdminError } = await db
      .from('pessoas')
      .insert({ nome: 'Administrador', id_igreja: igrejaId })
      .select('id')
      .single();

    if (pessoaAdminError || !pessoaAdmin) {
      return { error: 'Erro ao criar pessoa administradora' };
    }

    // 3. Criar registro de usuário
    const { error: usuarioError } = await db
      .from('usuarios')
      .insert({ id: userId, id_igreja: igrejaId, id_pessoa: pessoaAdmin.id });

    if (usuarioError) {
      return { error: 'Erro ao vincular usuário à igreja' };
    }

    // 4. Lidar com pastor
    if (dto.eh_pastor) {
      await db
        .from('pessoas')
        .update({ nome: dto.pastor_nome || 'Pastor' })
        .eq('id', pessoaAdmin.id);
    } else if (dto.pastor_email) {
      const { data: inviteData } = await this.supabase
        .adminClient()
        .auth.admin.inviteUserByEmail(dto.pastor_email, {
          data: { nome: dto.pastor_nome },
        });

      if (inviteData?.user) {
        const { data: pessoaPastor } = await db
          .from('pessoas')
          .insert({
            nome: dto.pastor_nome,
            telefone: dto.pastor_telefone,
            email: dto.pastor_email,
            id_igreja: igrejaId,
          })
          .select('id')
          .single();

        if (pessoaPastor) {
          await db.from('usuarios').insert({
            id: inviteData.user.id,
            id_igreja: igrejaId,
            id_pessoa: pessoaPastor.id,
          });
        }
      }
    }

    // 5. Cargos padrão
    const { error: cargosError } = await db.from('cargos').insert([
      { nome: 'Pastor', id_igreja: igrejaId },
      { nome: 'Líder', id_igreja: igrejaId },
      { nome: 'Membro', id_igreja: igrejaId },
      { nome: 'Visitante', id_igreja: igrejaId },
    ]);

    if (cargosError) {
      return { error: 'Erro ao criar cargos padrão' };
    }

    // 6. Faixas etárias padrão
    const { error: faixasError } = await db.from('faixas_etarias').insert([
      { nome: 'Criança (0-12)', id_igreja: igrejaId },
      { nome: 'Adolescente (13-17)', id_igreja: igrejaId },
      { nome: 'Jovem (18-29)', id_igreja: igrejaId },
      { nome: 'Adulto (30-59)', id_igreja: igrejaId },
      { nome: 'Idoso (60+)', id_igreja: igrejaId },
    ]);

    if (faixasError) {
      return { error: 'Erro ao criar faixas etárias padrão' };
    }

    // 7. Tipos de pessoas padrão
    const { error: tiposError } = await db.from('tipos_pessoas').insert([
      { nome: 'Membro', id_igreja: igrejaId },
      { nome: 'Visitante', id_igreja: igrejaId },
      { nome: 'Colaborador', id_igreja: igrejaId },
    ]);

    if (tiposError) {
      return { error: 'Erro ao criar tipos de pessoas padrão' };
    }

    // 8. Departamento padrão
    const { data: departamento, error: deptError } = await db
      .from('departamentos')
      .insert({ nome: 'Voluntários', id_igreja: igrejaId })
      .select('id')
      .single();

    if (deptError || !departamento) {
      return { error: 'Erro ao criar departamento padrão' };
    }

    // 9. Áreas padrão
    const { data: areas, error: areasError } = await db
      .from('areas')
      .insert([
        { nome: 'Consolidação', id_departamento: departamento.id, id_igreja: igrejaId },
        { nome: 'Louvor', id_departamento: departamento.id, id_igreja: igrejaId },
      ])
      .select('id, nome');

    if (areasError || !areas) {
      return { error: 'Erro ao criar áreas padrão' };
    }

    // 10. Funções de área padrão
    const funcoesPayload = areas.flatMap((area: { id: string; nome: string }) => {
      if (area.nome === 'Consolidação') {
        return [
          { nome: 'Consolidador', id_area: area.id, id_igreja: igrejaId },
          { nome: 'Coordenador', id_area: area.id, id_igreja: igrejaId },
        ];
      }
      if (area.nome === 'Louvor') {
        return [
          { nome: 'Músico', id_area: area.id, id_igreja: igrejaId },
          { nome: 'Vocalista', id_area: area.id, id_igreja: igrejaId },
        ];
      }
      return [];
    });

    if (funcoesPayload.length > 0) {
      const { error: funcoesError } = await db
        .from('funcoes_area')
        .insert(funcoesPayload);

      if (funcoesError) {
        return { error: 'Erro ao criar funções de área padrão' };
      }
    }

    // 11. Etapas de consolidação padrão
    const etapas = [
      '1º Contato',
      'Em acompanhamento',
      'Recebeu visita',
      'Convertido',
      'Batizado',
      'Integrado',
      'Inativo',
    ];

    const { error: etapasError } = await db.from('etapas_consolidacao').insert(
      etapas.map((nome, index) => ({
        nome,
        ordem: index + 1,
        id_igreja: igrejaId,
      })),
    );

    if (etapasError) {
      return { error: 'Erro ao criar etapas de consolidação padrão' };
    }

    return { success: true };
  }
}
