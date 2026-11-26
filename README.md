# Backend - Sistema de Locação de Veículos

NestJS 11 + Prisma 6 + SQLite + JWT. Aluno: Eduardo Ilha.

## Como rodar (VS Code)

Precisa do Node.js 20 ou superior. No terminal, dentro da pasta do projeto:

    npm install
    cp .env.example .env      # Windows (PowerShell): copy .env.example .env
    npm run setup             # cria o banco, as tabelas e os dados de exemplo
    npm run start:dev

- API: http://localhost:3000
- Documentação interativa (Swagger): http://localhost:3000/docs
- Ver o banco: `npm run studio`
- Testar pelo VS Code: arquivo `api.http` (extensão REST Client)

Guarde no Git a pasta `prisma/migrations` criada pelo `npm run setup`.

## Usuários de demonstração

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | admin@locadora.com | admin123 |
| Cliente | cliente@locadora.com | cliente123 |

## Rotas

Rotas com login usam o cabeçalho `Authorization: Bearer <access_token>`.

| Método | Rota | Acesso | Para que serve |
|---|---|---|---|
| POST | /auth/register | público | cadastro (email, senha, nome, telefone?, cnh?) |
| POST | /auth/login | público | devolve access_token e user |
| GET / PATCH | /users/me | logado | ver / editar o próprio perfil |
| GET | /users | admin | listar usuários |
| GET | /categorias, /categorias/:id | público | consultar categorias |
| POST / PATCH / DELETE | /categorias, /categorias/:id | admin | manter categorias |
| GET | /veiculos | público | veículos disponíveis, com filtros |
| GET | /veiculos/:id | público | detalhes do veículo |
| GET | /veiculos/todos | admin | frota completa |
| POST / PATCH / DELETE | /veiculos, /veiculos/:id | admin | manter veículos |
| POST | /reservas/simular | logado | calcula o valor sem gravar |
| POST | /reservas | logado | reserva (veiculoId, data_inicio, data_fim) |
| GET | /reservas/minhas | logado | histórico do cliente |
| GET | /reservas/:id | dono ou admin | detalhes |
| PATCH | /reservas/:id/cancelar | dono ou admin | cancelar |
| PATCH | /reservas/:id/status | admin | retirada e devolução |
| GET | /reservas | admin | todas as reservas |

Filtros de `GET /veiculos`: `categoriaId`, `precoMin`, `precoMax`, `data_inicio`, `data_fim`.

## Regras de negócio

- Datas no formato AAAA-MM-DD; `data_fim` é o dia da devolução (10 a 13 = 3 diárias).
- `valor_total` = diárias x `valor_diaria` da categoria, calculado no servidor e fixado na reserva.
- Não há reservas sobrepostas do mesmo veículo; devolução e nova retirada podem ser no mesmo dia.
- Status: CONFIRMADA -> EM_ANDAMENTO -> CONCLUIDA, ou CONFIRMADA -> CANCELADA.
- O cadastro público sempre cria um CLIENTE.

## Estrutura

    prisma/schema.prisma   tabelas e relacionamentos
    prisma/seed.ts         dados de exemplo
    src/auth               cadastro, login, JWT e permissões
    src/users              perfil
    src/categorias         CRUD de categorias
    src/veiculos           CRUD e catálogo
    src/reservas           agendamento e histórico
    src/common             datas e tratamento de erros

Tabelas: User, Profile, Categoria, Veiculo, Reserva.
