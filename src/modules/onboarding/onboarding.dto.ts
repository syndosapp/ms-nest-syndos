import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CriarIgrejaDto {
  @ApiProperty({ example: 'Igreja Boas Novas' })
  @IsString()
  @IsNotEmpty({ message: 'Nome da igreja é obrigatório' })
  nome: string;

  @ApiProperty({ example: 'celula', description: 'Modelo de célula da igreja' })
  @IsString()
  @IsNotEmpty({ message: 'Modelo de célula é obrigatório' })
  modelo_celula: string;

  @ApiProperty({ example: 'Célula' })
  @IsString()
  @IsNotEmpty({ message: 'Nome singular da célula é obrigatório' })
  nome_celula_singular: string;

  @ApiProperty({ example: 'Células' })
  @IsString()
  @IsNotEmpty({ message: 'Nome plural da célula é obrigatório' })
  nome_celula_plural: string;

  @ApiPropertyOptional({ example: '12.345.678/0001-99' })
  @IsOptional()
  @IsString()
  cnpj?: string;

  @ApiProperty({ description: 'Indica se o usuário atual é o pastor da igreja' })
  @IsBoolean({ message: 'eh_pastor deve ser um booleano' })
  eh_pastor: boolean;

  @ApiPropertyOptional({ example: 'Rev. Carlos Souza' })
  @IsOptional()
  @IsString()
  pastor_nome?: string;

  @ApiPropertyOptional({ example: 'pastor@igreja.com' })
  @IsOptional()
  @IsEmail({}, { message: 'E-mail do pastor inválido' })
  pastor_email?: string;

  @ApiPropertyOptional({ example: '11988887777' })
  @IsOptional()
  @IsString()
  pastor_telefone?: string;
}
