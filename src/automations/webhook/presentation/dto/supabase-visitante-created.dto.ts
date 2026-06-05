import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class VisitanteCreatedRecordDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsOptional()
  id_igreja?: string;

  @IsString()
  @IsOptional()
  id_pessoa?: string;

  @IsString()
  @IsOptional()
  id_responsavel?: string;
}

export class SupabaseVisitanteCreatedDto {
  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  table: string;

  @IsString()
  @IsNotEmpty()
  schema: string;

  @ValidateNested()
  @Type(() => VisitanteCreatedRecordDto)
  record: VisitanteCreatedRecordDto;

  @IsObject()
  @IsOptional()
  old_record?: Record<string, unknown>;
}
