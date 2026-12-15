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
## Identidade visual

O Time Walk usa a mesma identidade do [Pareador Commander](https://github.com/lucasfsanti/pareador-commander) e das
Ligas da Counter Game House: fundo Roxo Magia com a estampa C, barra Dark no topo e no rodapé, Amarelo Energia nos
destaques, botões em pílula e blocos com borda grossa e sombra sólida. Tema único, sem alternar para o escuro.

- A identidade (fontes, cores, tema dos componentes do Nuxt UI, imagens da marca, ícones empacotados) vem do layer
  [`@countergamehouse/components`](https://github.com/lucasfsanti/counter-components), o mesmo dos pareadores e do
  telão. Fontes e ícones entram no build, então funcionam sem internet.
- Cada timer é um bloco escuro. O primeiro usa o Amarelo Energia e os seguintes alternam tons claros das cores da
  identidade (`app/utils/colorPalettes.js`). Com um timer só, o relógio ocupa a tela (cabe em 1366×768 sem rolar);
  com três ou mais, cabem três por linha.
- Para mudar cores ou botões, mude no `counter-components` (não copie aqui). O visual do timer fica nas classes
  `timer-*` de `Timer.vue`, que o pareador ajusta nas próprias páginas.

## Uso nos pareadores

O Time Walk é também o pacote `@countergamehouse/time-walk`, uma layer Nuxt. Os pareadores o instalam pelo npm,
apontando para uma tag do GitHub, e o carregam com `extends`:

```jsonc
// package.json
"@countergamehouse/time-walk": "git+https://github.com/lucasfsanti/Counter-Time-Walk.git#v0.1.0"
```

```ts
// nuxt.config.ts
extends: ['@countergamehouse/components', '@countergamehouse/time-walk']
```

O que o Time Walk registra globalmente (atalhos, CSS, plugins, páginas) também vale no pareador. O `@countergamehouse/components`
e os módulos do Nuxt são `peerDependencies`: quem usa o Time Walk instala uma vez só.
