import { BadRequestException } from '@nestjs/common';

const UM_DIA = 24 * 60 * 60 * 1000;

/** Data de hoje (fuso de Brasília) como meia-noite UTC. */
export function hoje(): Date {
  const texto = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
  return new Date(`${texto}T00:00:00.000Z`);
}

/** Valida o período e devolve as datas e a quantidade de diárias. */
export function lerPeriodo(inicio: string, fim: string) {
  const data_inicio = new Date(`${inicio}T00:00:00.000Z`);
  const data_fim = new Date(`${fim}T00:00:00.000Z`);
  const dias = Math.round((data_fim.getTime() - data_inicio.getTime()) / UM_DIA);
  if (!(dias >= 1)) {
    throw new BadRequestException('data_fim deve ser posterior a data_inicio');
  }
  return { data_inicio, data_fim, dias };
}
