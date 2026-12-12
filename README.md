# Counter-Time-Walk
Countdown Timer made for tracking TCG round times. Made for Counter Game House.

## Publicação

O GitHub Actions publica no GitHub Pages a cada push na `master`, na raiz do domínio próprio
`timer.countergamehouse.com.br` (Settings → Pages → Custom domain; DNS: `CNAME timer → lucasfsanti.github.io`,
DNS only na Cloudflare). Para voltar a `lucasfsanti.github.io/Counter-Time-Walk/`, remova o domínio e crie a
variável do repositório `PAGES_BASE_URL` = `/Counter-Time-Walk/`. Dentro do pareador o timer vem como layer e
não depende desse endereço. O passo a passo completo está em `docs/DOMINIO.md` do pareador-commander.

# Nuxt Minimal Starter

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.