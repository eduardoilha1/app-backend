import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {

  const usuarios = [
    { email: 'admin@locadora.com', senha: 'admin123', nome: 'Administrador', role: Role.ADMIN },
    { email: 'cliente@locadora.com', senha: 'cliente123', nome: 'Cliente Teste', role: Role.CLIENTE },
  ];
  for (const u of usuarios) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        senha: await bcrypt.hash(u.senha, 10),
        role: u.role,
        profile: { create: { nome: u.nome } },
      },
    });
  }

  const categorias = [
    { nome: 'Econômico', valor_diaria: 99.9, descricao: 'Compactos 1.0' },
    { nome: 'Sedan', valor_diaria: 159.9, descricao: 'Porta-malas amplo' },
    { nome: 'SUV', valor_diaria: 229.9, descricao: 'Espaço e conforto' },
  ];
  const ids: Record<string, number> = {};
  for (const c of categorias) {
    const salva = await prisma.categoria.upsert({ where: { nome: c.nome }, update: {}, create: c });
    ids[c.nome] = salva.id;
  }

  const veiculos = [
    { placa: 'ABC1D23', modelo: 'Fiat Mobi', ano: 2024, cor: 'Branco', quilometragem: 12000, categoriaId: ids['Econômico'], imagemUrl: '/carro/mobi.jpg',},
    { placa: 'DEF4G56', modelo: 'Renault Kwid', ano: 2023, cor: 'Vermelho', quilometragem: 25000, categoriaId: ids['Econômico'], imagemUrl: '/carro/kwid.jpg', },
    { placa: 'GHI7J89', modelo: 'Toyota Corolla', ano: 2025, cor: 'Prata', quilometragem: 8000, categoriaId: ids['Sedan'], imagemUrl: '/carro/corolla.jpg', },
    { placa: 'JKL0M12', modelo: 'Jeep Compass', ano: 2024, cor: 'Preto', quilometragem: 18000, categoriaId: ids['SUV'], imagemUrl: '/carro/compass.jpg', },
  ];
  for (const v of veiculos) {
    await prisma.veiculo.upsert({ where: { placa: v.placa }, update: {}, create: v });
  }
  console.log('Banco populado com dados de exemplo.');
}

main().finally(() => prisma.$disconnect());
