import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Auth } from '../auth/decorators';
import { CreateVeiculoDto, FiltroVeiculosDto, UpdateVeiculoDto } from './dto';
import { VeiculosService } from './veiculos.service';

@ApiTags('veiculos')
@Controller('veiculos')
export class VeiculosController {
  constructor(private service: VeiculosService) {}

  @Get()
  listar(@Query() filtros: FiltroVeiculosDto) {
    return this.service.listar(filtros);
  }

  // precisa ficar antes de ':id'
  @Get('todos')
  @Auth(Role.ADMIN)
  listarTodos() {
    return this.service.listarTodos();
  }

  @Get(':id')
  buscar(@Param('id', ParseIntPipe) id: number) {
    return this.service.buscar(id);
  }

  @Post()
  @Auth(Role.ADMIN)
  criar(@Body() dto: CreateVeiculoDto) {
    return this.service.criar(dto);
  }

  @Patch(':id')
  @Auth(Role.ADMIN)
  atualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateVeiculoDto) {
    return this.service.atualizar(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @Auth(Role.ADMIN)
  remover(@Param('id', ParseIntPipe) id: number) {
    return this.service.remover(id);
  }
}
