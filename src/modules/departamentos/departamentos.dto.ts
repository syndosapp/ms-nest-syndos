import {
  IsNotEmpty,
  IsOptional,
  IsArray,
} from 'class-validator';

export class CadastrarDepartamentoDto {
  @IsNotEmpty()
  nome: string;

  @IsOptional()
  id_lider?: string;

  @IsOptional()
  id_lider2?: string;

  @IsOptional()
  lider_email?: string;

  @IsOptional()
  lider2_email?: string;
}

export class EditarDepartamentoDto {
  @IsOptional()
  nome?: string;

  @IsOptional()
  id_lider?: string;

  @IsOptional()
  id_lider2?: string;
}

export class CadastrarAreaDto {
  @IsNotEmpty()
  nome: string;

  @IsNotEmpty()
  id_departamento: string;

  @IsOptional()
  id_lider?: string;

  @IsOptional()
  id_lider2?: string;
}

export class EditarAreaDto {
  @IsOptional()
  nome?: string;

  @IsOptional()
  id_lider?: string;

  @IsOptional()
  id_lider2?: string;
}

export class CadastrarFuncaoAreaDto {
  @IsNotEmpty()
  nome: string;

  @IsNotEmpty()
  id_area: string;
}

export class EditarFuncaoAreaDto {
  @IsOptional()
  nome?: string;
}

export class CadastrarMembroAreaDto {
  @IsNotEmpty()
  id_pessoa: string;

  @IsNotEmpty()
  id_area: string;

  @IsArray()
  @IsOptional()
  funcao_ids?: string[];
}

export class EditarMembroAreaDto {
  @IsArray()
  @IsOptional()
  funcao_ids?: string[];
}
