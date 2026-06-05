# Pós-Entrega — Checklist de Deploy

## 1. Configurar Variáveis de Ambiente

Copie o `.env.example` e crie um `.env`:

```
PORT=3001
SUPABASE_URL=https://SEU-PROJETO.supabase.co
SUPABASE_ANON_KEY=eyJ...  (Supabase > Settings > API > anon key)
SUPABASE_SERVICE_ROLE_KEY=eyJ...  (Supabase > Settings > API > service_role key)
SUPABASE_JWT_SECRET=...  (Supabase > Settings > API > JWT Secret)
FRONTEND_URL=https://seu-frontend.vercel.app  (ou localhost:3000 em dev)
```

## 2. Instalar Dependências

```bash
cd D:/_tech/saas-igreja/teste-backend
npm install
```

## 3. Build & Rodar

```bash
# Desenvolvimento (hot reload)
npm run start:dev

# Produção
npm run build
npm run start
```

A API sobe em `http://localhost:3001`
Swagger/docs em `http://localhost:3001/docs`

## 4. Adaptar o Frontend

O frontend precisa parar de chamar o Supabase diretamente e passar a chamar esta API.

### Padrão de chamada

Cada server action do Next.js vira uma chamada `fetch` ao backend:

```typescript
// Antes (server action direta no Supabase)
const { data } = await supabase.from('pessoas').insert(...)

// Depois (chama o backend)
const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pessoas`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${accessToken}`,  // JWT do Supabase Auth
  },
  body: JSON.stringify(dto),
})
const data = await res.json()
```

### Variável de ambiente no frontend

Adicione ao `.env.local` do frontend:
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Em produção, troque pelo URL do backend deployado (Railway, Render, Fly.io, etc.).

### Token de autenticação

O token JWT continua sendo emitido pelo Supabase Auth. O frontend já faz login normalmente via `supabase.auth.signInWithPassword()`. O access_token retornado vai no header `Authorization: Bearer <token>` de todas as chamadas ao backend.

## 5. Deploy do Backend

Opções recomendadas:

### Railway (mais simples)
1. Crie conta em railway.app
2. New Project → Deploy from GitHub
3. Configure as variáveis de ambiente
4. Railway detecta `npm run start` automaticamente

### Render
1. New Web Service
2. Build Command: `npm install && npm run build`
3. Start Command: `npm run start`

### Fly.io
```bash
fly launch
fly secrets set SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=...
fly deploy
```

## 6. CORS

O backend já tem CORS configurado via `FRONTEND_URL`. Certifique-se que em produção essa variável aponta para o domínio exato do frontend (sem barra final).

## 7. Supabase — Permissões de Service Role

O backend usa a `SERVICE_ROLE_KEY` para operações administrativas (criar usuários, contornar RLS quando necessário). Isso é seguro pois a chave fica apenas no servidor, nunca exposta ao cliente.

O RLS do Supabase continua ativo para operações de usuário normal (o `adminClient()` é usado apenas quando necessário).
