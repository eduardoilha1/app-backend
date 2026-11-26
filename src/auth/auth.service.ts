import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async register({ email, senha, ...profile }: RegisterDto) {
    const emailNormalizado = email.toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email: emailNormalizado } })) {
      throw new ConflictException('E-mail já cadastrado');
    }
    const user = await this.prisma.user.create({
      data: {
        email: emailNormalizado,
        senha: await bcrypt.hash(senha, 10),
        profile: { create: profile }, // o cadastro público sempre cria um CLIENTE
      },
    });
    return this.gerarToken(user.id);
  }

  async login({ email, senha }: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user || !(await bcrypt.compare(senha, user.senha))) {
      throw new UnauthorizedException('E-mail ou senha inválidos');
    }
    return this.gerarToken(user.id);
  }

  private async gerarToken(userId: number) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      omit: { senha: true },
      include: { profile: true },
    });
    return { access_token: await this.jwt.signAsync({ sub: userId }), user };
  }
}
