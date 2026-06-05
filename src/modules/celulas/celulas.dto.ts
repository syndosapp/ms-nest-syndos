import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
  IsIn,
  IsArray,
  IsEmail,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CadastrarCelulaDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  nome: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dia?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  hora?: string;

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
  @IsString()
  link_localizacao?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id_supervisao?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nova_supervisao_nome?: string;
}

export class EditarCelulaDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nome?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dia?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  hora?: string;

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
  @IsString()
  link_localizacao?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id_supervisao?: string;
}

export class CadastrarMembroCelulaDto {
  @ApiProperty({ enum: ['selecionar', 'criar'] })
  @IsIn(['selecionar', 'criar'])
  pessoa_mode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id_pessoa?: string;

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
  @IsString()
  cep?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  endereco_completo?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsArray()
  @IsOptional()
  funcao_ids?: string[];
}

export class CadastrarSupervisaoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  nome: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id_supervisor1?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id_supervisor2?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  supervisor1_email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  supervisor2_email?: string;
}

export class EditarSupervisaoDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nome?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id_supervisor1?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id_supervisor2?: string;
}
