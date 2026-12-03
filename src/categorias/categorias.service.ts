import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoriaDto, UpdateCategoriaDto } from './dto';

@Injectable()
export class CategoriasService {
  constructor(private prisma: PrismaService) {}

  listar() {
    return this.prisma.categoria.findMany({ orderBy: { nome: 'asc' } });
  }

  async buscar(id: number) {
    const categoria = await this.prisma.categoria.findUnique({ where: { id }, include: { veiculos: true } });
    if (!categoria) throw new NotFoundException('Categoria não encontrada');
    return categoria;
  }

  criar(data: CreateCategoriaDto) {
    return this.prisma.categoria.create({ data });
  }

  atualizar(id: number, data: UpdateCategoriaDto) {
    return this.prisma.categoria.update({ where: { id }, data });
  }

  async remover(id: number) {
    await this.prisma.categoria.delete({ where: { id } });
  }
}
