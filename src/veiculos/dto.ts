import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Matches, Max, Min } from 'class-validator';
import { IsData } from '../common/is-data';


export class CreateVeiculoDto {
  @ApiProperty({ example: 'XYZ2A34' })
  @Transform(({ value }) => (typeof value === 'string' ? value.toUpperCase().replace('-', '') : value))
  @Matches(/^[A-Z]{3}\d[A-Z0-9]\d{2}$/, { message: 'placa inválida' })
  placa: string;

  @ApiProperty({ example: 'Volkswagen Polo' }) @IsString() @IsNotEmpty()
  modelo: string;

  @ApiProperty({ example: 2025 }) @IsInt() @Min(1990) @Max(2100)
  ano: number;

  @ApiProperty({ example: 'Azul' }) @IsString() @IsNotEmpty()
  cor: string;

  @ApiProperty({ example: 0 }) @IsInt() @Min(0)
  quilometragem: number;

  @ApiProperty({ example: 1 }) @IsInt()
  categoriaId: number;

  @IsOptional()
  @IsString()
  imagemUrl?: string;
}

export class UpdateVeiculoDto extends PartialType(CreateVeiculoDto, { skipNullProperties: false }) {}

export class FiltroVeiculosDto {
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt()
  categoriaId?: number;

  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(0)
  precoMin?: number;

  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(0)
  precoMax?: number;

  @IsOptional() @IsData()
  data_inicio?: string;

  @IsOptional() @IsData()
  data_fim?: string;
}
