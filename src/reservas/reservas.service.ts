import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Role, StatusReserva } from '@prisma/client';
import { UsuarioLogado } from '../auth/decorators';
import { hoje, lerPeriodo } from '../common/datas';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReservaDto } from './dto';

const INCLUIR = { veiculo: { include: { categoria: true } } };

// Mudanças de status permitidas
const TRANSICOES: Record<StatusReserva, StatusReserva[]> = {
  CONFIRMADA: ['EM_ANDAMENTO', 'CANCELADA'],
  EM_ANDAMENTO: ['CONCLUIDA'],
  CONCLUIDA: [],
  CANCELADA: [],
};

@Injectable()
export class ReservasService {
  constructor(private prisma: PrismaService) {}

  /** Calcula o valor sem gravar (tela de agendamento). */
  async simular({ veiculoId, data_inicio, data_fim }: CreateReservaDto) {
    const periodo = lerPeriodo(data_inicio, data_fim);
    if (periodo.data_inicio < hoje()) {
      throw new BadRequestException('data_inicio não pode estar no passado');
    }
    const veiculo = await this.prisma.veiculo.findUnique({ where: { id: veiculoId }, include: { categoria: true } });
    if (!veiculo) throw new NotFoundException('Veículo não encontrado');

    const { valor_diaria } = veiculo.categoria;
    return {
      veiculoId,
      data_inicio: periodo.data_inicio,
      data_fim: periodo.data_fim,
      dias: periodo.dias,
      valor_diaria,
      valor_total: Math.round(valor_diaria * 100 * periodo.dias) / 100,
    };
  }

  async criar(userId: number, dto: CreateReservaDto) {
    const { data_inicio, data_fim, valor_total } = await this.simular(dto);

    // Transação: verifica o conflito e grava de uma só vez
    return this.prisma.$transaction(async (tx) => {
      const conflito = await tx.reserva.findFirst({
        where: {
          veiculoId: dto.veiculoId,
          OR: [
            {
              status: { in: ['CONFIRMADA', 'EM_ANDAMENTO'] },
              data_inicio: { lt: data_fim },
              data_fim: { gt: data_inicio },
            },
            // veículo atrasado: não pode ser reservado a partir de hoje
            ...(data_inicio <= hoje() ? [{ status: StatusReserva.EM_ANDAMENTO }] : []),
          ],
        },
      });
      if (conflito) throw new ConflictException('Veículo indisponível neste período');

      return tx.reserva.create({
        data: { userId, veiculoId: dto.veiculoId, data_inicio, data_fim, valor_total },
        include: INCLUIR,
      });
    });
  }

  historico(userId: number) {
    return this.prisma.reserva.findMany({ where: { userId }, include: INCLUIR, orderBy: { data_inicio: 'desc' } });
  }

  listarTodas() {
    return this.prisma.reserva.findMany({
      include: { ...INCLUIR, user: { select: { id: true, email: true, profile: true } } },
      orderBy: { data_inicio: 'desc' },
    });
  }

  /** Cliente só enxerga as próprias reservas; admin enxerga todas. */
  async buscar(id: number, user: UsuarioLogado) {
    const reserva = await this.prisma.reserva.findFirst({
      where: { id, userId: user.role === Role.ADMIN ? undefined : user.id },
      include: INCLUIR,
    });
    if (!reserva) throw new NotFoundException('Reserva não encontrada');
    return reserva;
  }

  async cancelar(id: number, user: UsuarioLogado) {
    await this.buscar(id, user);
    return this.mudarStatus(id, StatusReserva.CANCELADA);
  }

  async mudarStatus(id: number, status: StatusReserva) {
    const reserva = await this.prisma.reserva.findUnique({ where: { id } });
    if (!reserva) throw new NotFoundException('Reserva não encontrada');
    if (!TRANSICOES[reserva.status].includes(status)) {
      throw new BadRequestException(`Não é possível mudar de ${reserva.status} para ${status}`);
    }
    return this.prisma.reserva.update({
      where: { id, status: reserva.status },
      data: { status },
      include: INCLUIR,
    });
  }
}
