import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { RequestUser } from '../../common/types/auth.types';

@Injectable()
export class DashboardService {
  constructor(private readonly supabase: SupabaseService) {}

  async getMetricas(user: RequestUser) {
    const db = this.supabase.adminClient();
    const igrejaId = user.igrejaId;

    const [pessoas, visitantes, celulas, departamentos] = await Promise.all([
      db.from('pessoas').select('id', { count: 'exact', head: true })
        .eq('id_igreja', igrejaId).eq('excluido', false).eq('ativo', true),
      db.from('cartao_consolidacao').select('id, pessoas!inner(id_igreja)', { count: 'exact', head: true })
        .eq('excluido', false)
        .eq('pessoas.id_igreja', igrejaId),
      db.from('celulas').select('id', { count: 'exact', head: true })
        .eq('id_igreja', igrejaId).eq('excluido', false).eq('ativo', true),
      db.from('departamentos').select('id', { count: 'exact', head: true })
        .eq('id_igreja', igrejaId).eq('excluido', false).eq('ativo', true),
    ]);

    return {
      success: true,
      data: {
        pessoas_ativas: pessoas.count ?? 0,
        visitantes_em_consolidacao: visitantes.count ?? 0,
        celulas_ativas: celulas.count ?? 0,
        departamentos_ativos: departamentos.count ?? 0,
      },
    };
  }
}
