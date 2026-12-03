import { Body, Controller, Get, Module, Patch } from '@nestjs/common';
import { ApiTags, PartialType, PickType } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Auth, Usuario, UsuarioLogado } from '../auth/decorators';
import { RegisterDto } from '../auth/dto';
import { PrismaService } from '../prisma/prisma.service';

// skipNullProperties: false -> rejeita "nome": null
class UpdateProfileDto extends PartialType(PickType(RegisterDto, ['nome', 'telefone', 'cnh'] as const), {
  skipNullProperties: false,
}) {}

@ApiTags('users')
@Controller('users')
class UsersController {
  constructor(private prisma: PrismaService) {}

  @Get('me')
  @Auth()
  me(@Usuario() user: UsuarioLogado) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      omit: { senha: true },
      include: { profile: true },
    });
  }

  @Patch('me')
  @Auth()
  async atualizar(@Usuario() user: UsuarioLogado, @Body() dto: UpdateProfileDto) {
    await this.prisma.profile.update({ where: { userId: user.id }, data: dto });
    return this.me(user);
  }

  @Get()
  @Auth(Role.ADMIN)
  listar() {
    return this.prisma.user.findMany({ omit: { senha: true }, include: { profile: true } });
  }
}

@Module({ controllers: [UsersController] })
export class UsersModule {}
