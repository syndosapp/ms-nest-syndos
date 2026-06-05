import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CadastrarVisitanteDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  nome_completo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  telefone?: string;

  @ApiPropertyOptional({ enum: ['M', 'F'] })
  @IsOptional()
  @IsIn(['M', 'F'])
  sexo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  id_faixa_etaria?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id_responsavel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  obs?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  ja_cristao?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tempo_cristao?: string;
}

export class EditarVisitanteDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nome_completo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  telefone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id_responsavel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  obs?: string;
}

export class MoverVisitanteDto {
  @ApiProperty()
  @IsNotEmpty()
  id_etapa: number;

  @ApiPropertyOptional({ description: 'ID da célula (vinculo=celula)' })
  @IsOptional()
  id_celula_vinculo?: number;

  @ApiPropertyOptional({ description: 'ID da organização (vinculo=org)' })
  @IsOptional()
  id_org_vinculo?: number;

  @ApiPropertyOptional({ description: 'ID do departamento (vinculo=dpto)' })
  @IsOptional()
  id_dpto_vinculo?: number;
}

export class RegistrarInteracaoDto {
  @ApiProperty({ enum: ['mensagem', 'ligacao', 'visita', 'outro'] })
  @IsIn(['mensagem', 'ligacao', 'visita', 'outro'])
  tipo_registro: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  texto?: string;
}

export class AtualizarEnderecoVisitanteDto {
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
