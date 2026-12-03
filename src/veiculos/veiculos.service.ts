import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, StatusReserva } from '@prisma/client';
import { hoje, lerPeriodo } from '../common/datas';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVeiculoDto, FiltroVeiculosDto, UpdateVeiculoDto } from './dto';

@Injectable()
export class VeiculosService {
  constructor(private prisma: PrismaService) {}

  /**
   * Com data_inicio e data_fim: só veículos livres no período.
   * Sem datas: só veículos que estão no pátio hoje.
   */
  listar({ categoriaId, precoMin, precoMax, data_inicio, data_fim }: FiltroVeiculosDto) {
    if (!data_inicio !== !data_fim) {
      throw new BadRequestException('Informe data_inicio e data_fim juntas');
    }

    // Reservas que tornam o veículo indisponível
    let ocupado: Prisma.ReservaWhereInput;
    if (data_inicio && data_fim) {
      const periodo = lerPeriodo(data_inicio, data_fim);
      ocupado = {
        status: { in: [StatusReserva.CONFIRMADA, StatusReserva.EM_ANDAMENTO] },
        data_inicio: { lt: periodo.data_fim },
        data_fim: { gt: periodo.data_inicio },
      };
    } else {
      const dia = hoje();
      ocupado = {
        OR: [
          { status: StatusReserva.EM_ANDAMENTO }, // ainda não foi devolvido
          { status: StatusReserva.CONFIRMADA, data_inicio: { lte: dia }, data_fim: { gt: dia } },
        ],
      };
    }

    return this.prisma.veiculo.findMany({
      where: {
        categoriaId,
        categoria: { valor_diaria: { gte: precoMin, lte: precoMax } },
        reservas: { none: ocupado },
      },
      include: { categoria: true },
      orderBy: { modelo: 'asc' },
    });
  }

  async buscar(id: number) {
    const veiculo = await this.prisma.veiculo.findUnique({ where: { id }, include: { categoria: true } });
    if (!veiculo) throw new NotFoundException('Veículo não encontrado');
    return veiculo;
  }

  /** Lista completa para o painel do administrador. */
  listarTodos() {
    return this.prisma.veiculo.findMany({ include: { categoria: true }, orderBy: { modelo: 'asc' } });
  }

  criar(data: CreateVeiculoDto) {
    return this.prisma.veiculo.create({ data, include: { categoria: true } });
  }

  atualizar(id: number, data: UpdateVeiculoDto) {
    return this.prisma.veiculo.update({ where: { id }, data, include: { categoria: true } });
  }

  async remover(id: number) {
    await this.prisma.veiculo.delete({ where: { id } });
  }
}
