# Arquitetura do Backend Syndos

## Visão Geral

```
Frontend (Next.js)
       |
       | HTTP (Bearer JWT)
       ↓
Backend (NestJS + Fastify)  ← este projeto
       |
       | @supabase/supabase-js
       ↓
Supabase (PostgreSQL + Auth)
```

## Stack

| Camada         | Tecnologia                          | Motivo                                       |
| -------------- | ----------------------------------- | -------------------------------------------- |
| Framework      | NestJS 10                           | Modular, DI, TypeScript-first, escalável     |
| HTTP Adapter   | Fastify                             | 2x mais rápido que Express, validação nativa |
| Banco de Dados | Supabase (PostgreSQL)               | Já existente, RLS, Auth integrado            |
| Validação      | class-validator + class-transformer | Padrão NestJS, integrado ao ValidationPipe   |
| Docs           | @nestjs/swagger                     | OpenAPI automático                           |

## Multitenancy

Toda requisição autenticada resolve o `id_igreja` do usuário:

```
JWT → auth.getUser() → usuarios.id_igreja → RequestUser.igrejaId
```

Todos os serviços recebem `user.igrejaId` e filtram dados por ele. Nenhum dado de uma igreja vaza para outra.

```typescript
// Exemplo em qualquer service
const { data } = await this.supabase
  .adminClient()
  .from("pessoas")
  .select("*")
  .eq("id_igreja", user.igrejaId) // ← sempre presente
  .eq("excluido", false);
```

## Módulos de Domínio

```
src/
├── main.ts                    # Bootstrap Fastify + Swagger
├── app.module.ts              # Raiz — importa todos os módulos
├── supabase/                  # SupabaseModule (Global)
│   ├── supabase.module.ts
│   └── supabase.service.ts    # client(), adminClient(), clientWithToken()
├── common/
│   ├── guards/
│   │   └── jwt-auth.guard.ts  # Valida JWT + resolve igrejaId
│   ├── decorators/
│   │   └── current-user.decorator.ts
│   ├── filters/
│   │   └── http-exception.filter.ts
│   └── types/
│       └── auth.types.ts
└── modules/
    ├── auth/          # Login, cadastro, nova-senha, logout
    ├── onboarding/    # Criar igreja (fluxo completo de setup)
    ├── visitantes/    # Gestão de visitantes e consolidação
    ├── pessoas/       # Cadastro e gestão de pessoas
    ├── celulas/       # Células, supervisões, membros de célula
    ├── equipe/        # Membros da equipe/staff
    ├── departamentos/ # Departamentos, áreas, funções, membros de área
    ├── configuracoes/ # Cargos, faixas etárias, tipos, etapas, config da igreja
    └── perfil/        # Perfil do usuário logado
```

## Fluxo de Autenticação

```
1. POST /auth/login { email, password }
   → Supabase Auth signInWithPassword
   → Retorna { access_token, refresh_token, user }

2. Todas as rotas protegidas:
   → Header: Authorization: Bearer <access_token>
   → JwtAuthGuard valida via supabase.auth.getUser(token)
   → Resolve id_igreja do usuário
   → Injeta RequestUser no handler via @CurrentUser()
```

## Padrão de Resposta

Todos os endpoints retornam:

**Sucesso:**

```json
{ "success": true, "data": { ... } }
```

**Erro:**

```json
{ "error": "Mensagem de erro" }
```

**Erro de validação (400):**

```json
{ "statusCode": 400, "message": ["field should not be empty"] }
```

## Soft Delete

Nenhuma linha é deletada do banco. Excluir significa:

```sql
UPDATE tabela SET excluido = true, data_exclusao = NOW() WHERE id = ?
```

Todos os SELECTs devem filtrar por `excluido = false`.

## Clientes Supabase

| Cliente                  | Chave             | RLS       | Quando usar                                  |
| ------------------------ | ----------------- | --------- | -------------------------------------------- |
| `client()`               | ANON_KEY          | Ativo     | Autenticação pública                         |
| `adminClient()`          | SERVICE_ROLE      | Desligado | Operações do backend (padrão)                |
| `clientWithToken(token)` | ANON_KEY + Bearer | Ativo     | Operações que devem respeitar RLS do usuário |

## Endpoints — Mapa Completo

| Método | Path                                  | Ação Original                    |
| ------ | ------------------------------------- | -------------------------------- |
| POST   | /auth/login                           | loginAction                      |
| POST   | /auth/cadastro                        | cadastroAction                   |
| POST   | /auth/nova-senha                      | novaSenhaAction                  |
| POST   | /auth/logout                          | sairAction                       |
| POST   | /onboarding/criar-igreja              | criarIgrejaAction                |
| POST   | /visitantes                           | cadastrarVisitanteAction         |
| PATCH  | /visitantes/:cartaoId                 | editarVisitanteAction            |
| PATCH  | /visitantes/:cartaoId/mover           | moverVisitanteAction             |
| POST   | /visitantes/:cartaoId/interacoes      | registrarInteracaoAction         |
| DELETE | /visitantes/:cartaoId                 | excluirVisitanteAction           |
| PATCH  | /visitantes/:id/endereco              | atualizarEnderecoVisitanteAction |
| PATCH  | /pessoas/:id                          | atualizarInfoPessoaAction        |
| PATCH  | /pessoas/:id/toggle-ativo             | toggleAtivoPessoaAction          |
| PATCH  | /pessoas/:id/acesso                   | gerenciarAcessoPessoaAction      |
| POST   | /pessoas/:id/acesso                   | concederAcessoPessoaAction       |
| PATCH  | /pessoas/:id/endereco                 | atualizarEnderecoPessoaAction    |
| DELETE | /pessoas/:id                          | excluirPessoaAction              |
| DELETE | /pessoas/membros-celula/:id           | excluirMembroCelulaAction        |
| POST   | /equipe                               | cadastrarMembroEquipeAction      |
| PATCH  | /equipe/:id                           | editarMembroAction               |
| PATCH  | /equipe/:id/toggle-ativo              | toggleAtivoMembroAction          |
| POST   | /celulas                              | cadastrarCelulaAction            |
| PATCH  | /celulas/:id                          | editarCelulaAction               |
| DELETE | /celulas/:id                          | excluirCelulaAction              |
| PATCH  | /celulas/:id/toggle-ativo             | toggleAtivoCelulaAction          |
| POST   | /celulas/:celulaId/membros            | cadastrarMembroCelulaAction      |
| POST   | /celulas/supervisoes                  | cadastrarSupervisaoAction        |
| PATCH  | /celulas/supervisoes/:id              | editarSupervisaoAction           |
| POST   | /departamentos                        | cadastrarDepartamentoAction      |
| PATCH  | /departamentos/:id                    | editarDepartamentoAction         |
| DELETE | /departamentos/:id                    | excluirDepartamentoAction        |
| PATCH  | /departamentos/:id/toggle-ativo       | toggleAtivoDepartamentoAction    |
| POST   | /departamentos/areas                  | cadastrarAreaAction              |
| PATCH  | /departamentos/areas/:id              | editarAreaAction                 |
| DELETE | /departamentos/areas/:id              | excluirAreaAction                |
| PATCH  | /departamentos/areas/:id/toggle-ativo | toggleAtivoAreaAction            |
| POST   | /departamentos/areas/funcoes          | cadastrarFuncaoAction            |
| PATCH  | /departamentos/areas/funcoes/:id      | editarFuncaoAction               |
| DELETE | /departamentos/areas/funcoes/:id      | excluirFuncaoAction              |
| POST   | /departamentos/areas/:areaId/membros  | cadastrarMembroAreaAction        |
| PATCH  | /departamentos/areas/membros/:id      | editarMembroAreaAction           |
| DELETE | /departamentos/areas/membros/:id      | excluirMembroAreaAction          |
| POST   | /configuracoes/cargos                 | criarCargoAction                 |
| PATCH  | /configuracoes/cargos/:id             | editarCargoAction                |
| DELETE | /configuracoes/cargos/:id             | excluirCargoAction               |
| POST   | /configuracoes/faixas-etarias         | criarFaixaEtariaAction           |
| PATCH  | /configuracoes/faixas-etarias/:id     | editarFaixaEtariaAction          |
| DELETE | /configuracoes/faixas-etarias/:id     | excluirFaixaEtariaAction         |
| POST   | /configuracoes/tipos-pessoas          | criarTipoPessoaAction            |
| PATCH  | /configuracoes/tipos-pessoas/:id      | editarTipoPessoaAction           |
| DELETE | /configuracoes/tipos-pessoas/:id      | excluirTipoPessoaAction          |
| POST   | /configuracoes/funcoes-celula         | criarFuncaoCelulaAction          |
| PATCH  | /configuracoes/funcoes-celula/:id     | editarFuncaoCelulaAction         |
| DELETE | /configuracoes/funcoes-celula/:id     | excluirFuncaoCelulaAction        |
| POST   | /configuracoes/etapas                 | criarEtapaAction                 |
| PATCH  | /configuracoes/etapas/:id             | editarEtapaAction                |
| DELETE | /configuracoes/etapas/:id             | excluirEtapaAction               |
| PATCH  | /configuracoes/etapas/:id/toggle      | toggleEtapaAction                |
| PATCH  | /configuracoes/etapas/reordenar       | reordenarEtapasAction            |
| PATCH  | /configuracoes/igreja                 | atualizarDadosIgrejaAction       |
| PATCH  | /configuracoes/celulas-config         | atualizarCelulasConfigAction     |
| PATCH  | /perfil                               | atualizarPerfilAction            |
| PATCH  | /perfil/senha                         | alterarSenhaAction               |
