import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { LoginDto, CadastroDto, NovaSenhaDto } from './auth.dto';

type SuccessResponse<T = undefined> = T extends undefined
  ? { success: true }
  : { success: true; data: T };

type ErrorResponse = { error: string };

type ServiceResult<T = undefined> = SuccessResponse<T> | ErrorResponse;

@Injectable()
export class AuthService {
  constructor(private readonly supabase: SupabaseService) {}

  async login(dto: LoginDto): Promise<ServiceResult<{ user: object; access_token: string; refresh_token: string }>> {
    const { data, error } = await this.supabase
      .client()
      .auth.signInWithPassword({ email: dto.email, password: dto.password });

    if (error || !data.session) {
      return { error: error?.message ?? 'Erro ao realizar login' };
    }

    const { session } = data;
    return {
      success: true,
      data: {
        user: session.user,
        access_token: session.access_token,
        refresh_token: session.refresh_token,
      },
    };
  }

  async cadastro(dto: CadastroDto): Promise<ServiceResult> {
    const { error } = await this.supabase
      .adminClient()
      .auth.admin.createUser({
        email: dto.email,
        password: dto.password,
        email_confirm: false,
        user_metadata: { nome: dto.nome, whatsapp: dto.whatsapp },
      });

    if (error) {
      if (error.message.toLowerCase().includes('already registered')) {
        return { error: 'E-mail já cadastrado' };
      }
      return { error: error.message };
    }

    return { success: true };
  }

  async novaSenha(dto: NovaSenhaDto, token: string): Promise<ServiceResult> {
    const { error } = await this.supabase
      .clientWithToken(token)
      .auth.updateUser({ password: dto.password });

    if (error) {
      return { error: error.message };
    }

    return { success: true };
  }

  async logout(token: string): Promise<ServiceResult> {
    await this.supabase.clientWithToken(token).auth.signOut();
    return { success: true };
  }
}
