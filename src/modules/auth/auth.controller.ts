import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto, CadastroDto, NovaSenhaDto } from './auth.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

interface FastifyRequestWithAuth {
  user: { userId: string; email: string; igrejaId: string; pessoaId?: string };
  accessToken: string;
  headers: Record<string, string>;
}

@ApiTags('Auth')
@ApiBearerAuth()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login com e-mail e senha' })
  @ApiResponse({ status: 200, description: 'Login realizado com sucesso' })
  @ApiResponse({ status: 401, description: 'Credenciais inválidas' })
  async loginAction(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('cadastro')
  @ApiOperation({ summary: 'Cadastro de novo usuário' })
  @ApiResponse({ status: 201, description: 'Usuário criado com sucesso' })
  @ApiResponse({ status: 400, description: 'E-mail já cadastrado ou dados inválidos' })
  async cadastroAction(@Body() dto: CadastroDto) {
    return this.authService.cadastro(dto);
  }

  @Post('nova-senha')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Atualizar senha do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Senha atualizada com sucesso' })
  @ApiResponse({ status: 401, description: 'Token inválido ou expirado' })
  async novaSenhaAction(
    @Body() dto: NovaSenhaDto,
    @Req() req: FastifyRequestWithAuth,
  ) {
    return this.authService.novaSenha(dto, req.accessToken);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Encerrar sessão do usuário' })
  @ApiResponse({ status: 200, description: 'Logout realizado com sucesso' })
  @ApiResponse({ status: 401, description: 'Token inválido ou expirado' })
  async sairAction(@Req() req: FastifyRequestWithAuth) {
    return this.authService.logout(req.accessToken);
  }
}
