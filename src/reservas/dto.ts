import { ApiProperty } from '@nestjs/swagger';
import { StatusReserva } from '@prisma/client';
import { IsEnum, IsInt } from 'class-validator';
import { IsData } from '../common/is-data';

export class CreateReservaDto {
  @ApiProperty({ example: 1 }) @IsInt()
  veiculoId: number;

  @IsData()
  data_inicio: string;

  @IsData()
  data_fim: string;
}

export class UpdateStatusDto {
  @ApiProperty({ enum: StatusReserva }) @IsEnum(StatusReserva)
  status: StatusReserva;
}
