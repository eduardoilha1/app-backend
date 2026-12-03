import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty() @IsEmail()
  email: string;

  @ApiProperty() @IsString() @MinLength(6) @MaxLength(72)
  senha: string;

  @ApiProperty() @IsString() @IsNotEmpty()
  nome: string;

  @ApiPropertyOptional() @IsOptional() @IsString()
  telefone?: string;

  @ApiPropertyOptional() @IsOptional() @Matches(/^\d{11}$/, { message: 'cnh deve ter 11 dígitos' })
  cnh?: string;
}

export class LoginDto {
  @ApiProperty({ example: 'cliente@locadora.com' }) @IsEmail()
  email: string;

  @ApiProperty({ example: 'cliente123' }) @IsString() @IsNotEmpty()
  senha: string;
}
