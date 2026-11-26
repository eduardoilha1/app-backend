import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Response } from 'express';

// Transforma erros do banco em respostas HTTP compreensíveis
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(erro: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const mapa: Record<string, [number, string]> = {
      P2002: [409, 'Já existe um registro com este valor único'],
      P2003: [409, 'Operação inválida: existe um vínculo com outro registro'],
      P2025: [404, 'Registro não encontrado'],
    };
    const [status, message] = mapa[erro.code] ?? [500, 'Erro no banco de dados'];
    res.status(status).json({ statusCode: status, message });
  }
}
