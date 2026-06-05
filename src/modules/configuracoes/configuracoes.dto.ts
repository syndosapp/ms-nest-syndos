import {
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsBoolean,
} from 'class-validator';

export class NomeDto {
  @IsNotEmpty()
  nome: string;
}

export class CriarEtapaDto {
  @IsNotEmpty()
  nome: string;

  @IsOptional()
  cor?: string;

  @IsOptional()
  id_area?: string;

  @IsBoolean()
  @IsOptional()
  vinculo?: boolean;
}

export class EditarEtapaDto {
  @IsOptional()
  nome?: string;

  @IsOptional()
  cor?: string;

  @IsOptional()
  id_area?: string;

  @IsBoolean()
  @IsOptional()
  vinculo?: boolean;
}

export class ReordenarEtapasDto {
  @IsArray()
  @IsNotEmpty()
  ordem: Array<{ id: string; ordem: number }>;
}

export class AtualizarIgrejaDto {
  @IsOptional()
  nome?: string;

  @IsOptional()
  cnpj?: string;
}

export class AtualizarCelulasConfigDto {
  @IsOptional()
  @IsBoolean()
  modelo_celula?: boolean;

  @IsOptional()
  nome_celula_singular?: string;

  @IsOptional()
  nome_celula_plural?: string;
}
