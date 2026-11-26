import { applyDecorators } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { IsISO8601, Matches } from 'class-validator';

/** Data no formato AAAA-MM-DD, existente no calendário. */
export const IsData = () =>
  applyDecorators(
    ApiProperty({ example: '2027-01-10' }),
    Matches(/^\d{4}-\d{2}-\d{2}$/, { message: '$property deve estar no formato AAAA-MM-DD' }),
    IsISO8601({ strict: true }, { message: '$property não é uma data válida' }),
  );
