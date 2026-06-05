import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AtualizarInfoPessoaDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nome?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  telefone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cpf?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  data_nascimento?: string;

  @ApiPropertyOptional({ enum: ['M', 'F'] })
  @IsOptional()
  @IsIn(['M', 'F'])
  sexo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id_faixa_etaria?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id_tipo_pessoa?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id_cargo?: string;
}

export class GerenciarAcessoDto {
  @ApiProperty({ enum: ['admin', 'lider', 'membro'] })
  @IsNotEmpty()
  @IsString()
  nivel_acesso: string;
}

export class ConcederAcessoDto {
  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty({ enum: ['admin', 'lider', 'membro'] })
  @IsNotEmpty()
  @IsString()
  nivel_acesso: string;
}

export class AtualizarEnderecoDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cep?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  endereco_completo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  longitude?: number;
}
