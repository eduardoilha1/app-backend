import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

export class CreateCategoriaDto {
  @ApiProperty({ example: 'Picape' }) @IsString() @IsNotEmpty()
  nome: string;

  @ApiProperty({ example: 249.9 }) @IsNumber({ maxDecimalPlaces: 2 }) @IsPositive()
  valor_diaria: number;

  @ApiPropertyOptional() @IsOptional() @IsString()
  descricao?: string;
}

export class UpdateCategoriaDto extends PartialType(CreateCategoriaDto, { skipNullProperties: false }) {}
