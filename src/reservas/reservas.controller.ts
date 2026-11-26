import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Auth, Usuario, UsuarioLogado } from '../auth/decorators';
import { CreateReservaDto, UpdateStatusDto } from './dto';
import { ReservasService } from './reservas.service';

@ApiTags('reservas')
@Controller('reservas')
@Auth()
export class ReservasController {
  constructor(private service: ReservasService) {}

  @Post('simular')
  @HttpCode(200)
  simular(@Body() dto: CreateReservaDto) {
    return this.service.simular(dto);
  }

  @Post()
  criar(@Usuario() user: UsuarioLogado, @Body() dto: CreateReservaDto) {
    return this.service.criar(user.id, dto);
  }

  @Get('minhas')
  historico(@Usuario() user: UsuarioLogado) {
    return this.service.historico(user.id);
  }

  @Get()
  @Auth(Role.ADMIN)
  listarTodas() {
    return this.service.listarTodas();
  }

  @Get(':id')
  buscar(@Param('id', ParseIntPipe) id: number, @Usuario() user: UsuarioLogado) {
    return this.service.buscar(id, user);
  }

  @Patch(':id/cancelar')
  cancelar(@Param('id', ParseIntPipe) id: number, @Usuario() user: UsuarioLogado) {
    return this.service.cancelar(id, user);
  }

  @Patch(':id/status')
  @Auth(Role.ADMIN)
  mudarStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateStatusDto) {
    return this.service.mudarStatus(id, dto.status);
  }
}
