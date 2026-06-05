# Migração do Frontend — Server Actions → API Backend

## Estratégia

A migração é feita módulo por módulo. O frontend continua funcionando durante a transição: cada server action é substituída por uma chamada HTTP ao backend.

## Passo 1 — Criar o cliente HTTP no frontend

Crie `src/lib/api/client.ts` no frontend:

```typescript
import { createClient } from '@/lib/supabase/client';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getAccessToken(): Promise<string | null> {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token ?? null;
}

export async function apiCall<T = any>(
  path: string,
  options: RequestInit = {},
): Promise<{ success: true; data?: T } | { error: string }> {
  const token = await getAccessToken();

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const body = await res.json();

  if (!res.ok) {
    return { error: body.error || body.message || 'Erro desconhecido' };
  }

  return body;
}
```

## Passo 2 — Criar helpers por módulo

Exemplo para visitantes (`src/lib/api/visitantes.ts`):

```typescript
import { apiCall } from './client';

export async function cadastrarVisitante(dto: CadastrarVisitanteDto) {
  return apiCall('/visitantes', { method: 'POST', body: JSON.stringify(dto) });
}

export async function editarVisitante(cartaoId: string, dto: EditarVisitanteDto) {
  return apiCall(`/visitantes/${cartaoId}`, { method: 'PATCH', body: JSON.stringify(dto) });
}

export async function moverVisitante(cartaoId: string, dto: MoverVisitanteDto) {
  return apiCall(`/visitantes/${cartaoId}/mover`, { method: 'PATCH', body: JSON.stringify(dto) });
}

export async function registrarInteracao(cartaoId: string, dto: RegistrarInteracaoDto) {
  return apiCall(`/visitantes/${cartaoId}/interacoes`, { method: 'POST', body: JSON.stringify(dto) });
}

export async function excluirVisitante(cartaoId: string) {
  return apiCall(`/visitantes/${cartaoId}`, { method: 'DELETE' });
}
```

## Passo 3 — Substituir as server actions

**Antes** (server action):
```typescript
// src/features/visitantes/actions/cadastrar-visitante-action.ts
'use server'
export async function cadastrarVisitanteAction(formData: FormData) {
  const supabase = await createClient();
  const { data } = await supabase.from('pessoas').insert(...)
  revalidatePath('/visitantes');
  return { success: true };
}
```

**Depois** (chama o backend):
```typescript
// src/features/visitantes/actions/cadastrar-visitante-action.ts
'use server'
import { cadastrarVisitante } from '@/lib/api/visitantes';

export async function cadastrarVisitanteAction(formData: FormData) {
  const dto = parseFormData(formData); // sua lógica de parse
  const result = await cadastrarVisitante(dto);
  if ('error' in result) return { error: result.error };
  revalidatePath('/visitantes');
  return { success: true };
}
```

Ou migre completamente para `useTransition` + chamada direta no cliente se preferir eliminar as server actions.

## Passo 4 — Autenticação

A autenticação ainda passa pelo Supabase Auth normalmente. A diferença é que o `POST /auth/login` agora retorna os tokens do backend:

```typescript
// No frontend, substitua a lógica de login
const result = await apiCall('/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email, password }),
});
// result.data.access_token — salve no cookie via supabase.auth.setSession()
```

**Alternativa mais simples**: mantenha o login via Supabase Auth diretamente no frontend (o backend aceita qualquer JWT válido do Supabase), e só migre as operações de dados.

## Checklist de Migração por Módulo

- [ ] Auth (login/logout)
- [ ] Onboarding (criar-igreja)
- [ ] Visitantes (6 actions)
- [ ] Pessoas (7 actions)
- [ ] Equipe (3 actions)
- [ ] Células (7 actions)
- [ ] Departamentos (14 actions)
- [ ] Configurações (19 actions)
- [ ] Perfil (2 actions)

## Leituras (queries)

As queries de leitura (ex: listar visitantes, buscar pessoa por id) ainda podem ser feitas diretamente no Supabase do frontend — o backend atual cobre apenas mutações (as server actions). Para uma migração completa das leituras também, adicione endpoints `GET` ao backend conforme necessário.
