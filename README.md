# Lanterna 🎞️ — streaming-clone

Catálogo de filmes e séries em alta, inspirado na experiência de serviços de streaming,
com **identidade visual própria**. Feito com React, TypeScript e a API da [TMDB](https://www.themoviedb.org/).

**Demo:** _em breve — adicione aqui o link do deploy (ex.: `https://lanterna.vercel.app`)_

> Projeto de estudo, sem fins comerciais. Não tem relação com nenhum serviço de streaming.
> Este produto usa a API da TMDB, mas não é endossado nem certificado pela TMDB.

## Funcionalidades

- Destaque (hero) aleatório entre os títulos em alta do dia
- Fileiras: Em alta, Filmes populares, Séries populares, Aventura, Animação
- Busca de filmes e séries
- Estados de carregamento (skeleton), erro com "Tentar de novo" e lista vazia
- Fileiras e imagens carregadas sob demanda (IntersectionObserver + `loading="lazy"` + `srcset`)
- Carrosséis acessíveis por teclado: <kbd>Tab</kbd> entra na fileira, <kbd>←</kbd> <kbd>→</kbd> navegam,
  <kbd>Home</kbd>/<kbd>End</kbd> vão ao início/fim; botões de rolagem com nome acessível
- Link "Pular para o conteúdo", foco visível, respeita `prefers-reduced-motion`
- Layout responsivo (mobile → telas largas)

## Stack

React 18 · TypeScript 7 (strict) · Vite 8 · SASS · Phosphor Icons · Vitest + Testing Library

## Rodando localmente

Requisitos: Node 20.19+ (ou 22.12+).

```bash
npm install
cp .env.example .env.local   # e coloque sua chave da TMDB
npm run dev
```

Pegue uma chave v3 gratuita em <https://www.themoviedb.org/settings/api>.

### Sobre a chave da API (importante)

Variáveis com prefixo `VITE_` são **embutidas no JavaScript enviado ao navegador** — qualquer
visitante consegue lê-las. Por isso há dois modos:

| Modo | Variáveis | Quando usar |
| --- | --- | --- |
| Direto | `VITE_TMDB_API_KEY` | Só desenvolvimento local |
| Proxy serverless | `VITE_TMDB_PROXY_URL=/api/tmdb` + `TMDB_API_KEY` | Deploy público |

O proxy fica em [`api/tmdb.ts`](api/tmdb.ts) (Vercel Functions). Ele injeta a chave no servidor,
só aceita rotas de leitura (`/trending`, `/movie`, `/tv`, `/discover`, `/search`) e envia cabeçalhos de cache.
Para testar o proxy localmente: `npx vercel dev`.

## Deploy (Vercel)

1. Importe o repositório na Vercel (o preset Vite é detectado automaticamente).
2. Em *Settings → Environment Variables*, defina:
   - `TMDB_API_KEY` = sua chave
   - `VITE_TMDB_PROXY_URL` = `/api/tmdb`
3. Faça o deploy e atualize o link **Demo** no topo deste README.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checagem de tipos + build de produção |
| `npm run preview` | Serve o build localmente |
| `npm test` | Roda os testes uma vez |
| `npm run test:watch` | Testes em modo watch |
| `npm run typecheck` | Só a checagem de tipos |

## Estrutura

```
api/tmdb.ts              proxy serverless
src/api/tmdb.ts          cliente TMDB (res.ok, erros tipados, normalização)
src/hooks/useAsync.ts    loading/erro/retry com AbortController
src/hooks/useInView.ts   carregamento sob demanda
src/components/          Header, Hero, Row (estados), Carousel (teclado), Brand
src/styles/              tokens e estilos globais
```
