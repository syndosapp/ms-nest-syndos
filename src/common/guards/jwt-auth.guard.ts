import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly supabase: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token não fornecido');
    }

    const token = authHeader.split(' ')[1];

    const { data, error } = await this.supabase
      .client()
      .auth.getUser(token);

    if (error || !data.user) {
      throw new UnauthorizedException('Token inválido ou expirado');
    }

    const { data: usuario } = await this.supabase
      .adminClient()
      .from('usuarios')
      .select('id_igreja, id_pessoa')
      .eq('id', data.user.id)
      .eq('excluido', false)
      .single();

    if (!usuario) {
      throw new UnauthorizedException('Usuário sem acesso à plataforma');
    }

    request.user = {
      userId: data.user.id,
      email: data.user.email,
      igrejaId: usuario.id_igreja,
      pessoaId: usuario.id_pessoa,
    };

    request.accessToken = token;

    return true;
  }
}
