import { applyDecorators, createParamDecorator, ExecutionContext, SetMetadata, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { AuthGuard } from './auth.guard';

export const ROLES_KEY = 'roles';
export type UsuarioLogado = { id: number; role: Role };

/** Exige login. Se informar perfis, exige um deles: @Auth(Role.ADMIN) */
export const Auth = (...roles: Role[]) =>
  applyDecorators(SetMetadata(ROLES_KEY, roles.length ? roles : undefined), UseGuards(AuthGuard), ApiBearerAuth());

export const Usuario = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): UsuarioLogado => ctx.switchToHttp().getRequest().user,
);
