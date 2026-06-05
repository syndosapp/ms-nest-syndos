import {
  IsNotEmpty,
  IsOptional,
  IsIn,
  MinLength,
} from 'class-validator';

export class AtualizarPerfilDto {
  @IsOptional()
  nome?: string;

  @IsOptional()
  telefone?: string;

  @IsOptional()
  cpf?: string;

  @IsOptional()
  data_nascimento?: string;

  @IsIn(['M', 'F'])
  @IsOptional()
  sexo?: string;

  @IsOptional()
  id_faixa_etaria?: string;

  @IsOptional()
  id_tipo_pessoa?: string;
}

export class AlterarSenhaDto {
  @IsNotEmpty()
  senha_anterior: string;

  @MinLength(8)
  nova_senha: string;

  @IsNotEmpty()
  confirmacao: string;
}
