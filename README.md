# Counter-Time-Walk
Countdown Timer made for tracking TCG round times. Made for Counter Game House.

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

- Fontes: Anton no relógio e nos títulos, Jost no texto e Montserrat nos números pequenos. Vêm do npm
  (`@fontsource`) e entram no build, então funcionam sem internet.
- Ícones: empacotados no build (`icon.clientBundle` no `nuxt.config.ts`), também para funcionar offline.
- Cada timer é um bloco escuro. O primeiro usa o Amarelo Energia e os seguintes alternam tons claros das cores da
  identidade (`app/utils/colorPalettes.js`). Com um timer só, o relógio ocupa a tela (cabe em 1366×768 sem rolar);
  com três ou mais, cabem três por linha.
- Tokens e componentes ficam em `app/assets/css/main.css` e `app/app.config.ts`. Quando o Time Walk entra como
  layer no pareador, esses dois arquivos também valem lá, por isso usam os mesmos valores do pareador. O visual do
  timer fica nas classes `timer-*` de `Timer.vue`, que o pareador ajusta nas próprias páginas.
