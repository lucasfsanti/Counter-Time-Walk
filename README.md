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

- A identidade (fontes, cores, tema dos componentes do Nuxt UI, imagens da marca, ícones empacotados) vem do layer
  [`@countergamehouse/components`](https://github.com/lucasfsanti/counter-components), o mesmo dos pareadores e do
  telão. Fontes e ícones entram no build, então funcionam sem internet.
- Cada timer é um bloco escuro. O primeiro usa o Amarelo Energia e os seguintes alternam tons claros das cores da
  identidade (`app/utils/colorPalettes.js`). Com um timer só, o relógio ocupa a tela (cabe em 1366×768 sem rolar);
  com três ou mais, cabem três por linha.
- Para mudar cores ou botões, mude no `counter-components` (não copie aqui). O visual do timer fica nas classes
  `timer-*` de `Timer.vue`, que o pareador ajusta nas próprias páginas.

## Contagem pelo horário de término

Enquanto um timer corre, o Time Walk guarda só o horário em que ele acaba (`endsAt`); o que falta é calculado pelo
relógio a cada redesenho. Por isso:

- a contagem não atrasa quando o navegador desacelera uma aba em segundo plano ou o computador hiberna;
- os timers ficam salvos no navegador (`localStorage`, chave `time-walk:timers:v1`): recarregar ou fechar e abrir a
  página traz de volta os mesmos timers, correndo ou pausados. Um timer que acabou com a página fechada volta em
  00:00, sem tocar o alarme;
- abas e janelas abertas no mesmo endereço mostram os mesmos timers. Iniciar, pausar, somar tempo, renomear, criar ou
  apagar um timer numa delas aparece nas outras na hora (evento `storage` do navegador, sem internet).

O texto salvo não muda a cada segundo: só quando alguém mexe nos timers. As regras ficam em `app/utils/timerState.ts`
(funções puras, também usadas para montar o estado do timer no formato do telão) e a sincronização em
`app/composables/useTimerSync.ts`. Ela não liga sozinha: o `app.vue` do Time Walk chama
`useTimerSync({ storageKey: 'time-walk:timers:v1' })` e cada app que usa o Time Walk como layer chama com a sua chave.

### Modo crescente (sem limite)

Um timer com `countUp: true` (na entrada da lista) começa de 00:00 e conta para cima, sem limite e sem alarme. Correndo,
`endsAt` guarda o instante em que ele marcava 00:00; parado, `currentTime` guarda o tempo que já passou. +/− tempo
somam ou tiram do tempo passado e o reset volta para 00:00. O modo entra na sincronização e no estado do telão
(`countUp`). O app sozinho não tem botão para ele: é para os pareadores (ex.: Playoffs do Commander, sem tempo de rodada).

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

O que o Time Walk registra globalmente (atalhos, CSS, plugins, páginas) também vale no pareador. Para manter o timer
igual entre a janela do organizador e o telão, o pareador chama `useTimerSync` com a própria chave. Mexa nos timers
pelos controles de `useTimer` (`startTimer`, `stopTimer`, `resetTimer` e o `currentTime`, que empurra o término se o
timer estiver correndo), não direto nos campos da lista. O `@countergamehouse/components`
e os módulos do Nuxt são `peerDependencies`: quem usa o Time Walk instala uma vez só.

## Versões

A cada merge na `master`, o deploy (`.github/workflows/nuxtjs.yml`) publica o site e, se der certo, cria a tag
`vX.Y.Z` e a release do GitHub, com as notas dos PRs. O rodapé do site mostra essa mesma versão. A versão é a do
`package.json` quando ela for maior que a última tag; senão, a última tag com o último número + 1 (ex.: `v0.2.0` →
`v0.2.1`). Para uma versão com novidade (número do meio), troque a `version` do `package.json` no próprio PR. Os
pareadores passam a usar a versão nova trocando o `#vX.Y.Z` no `package.json`.
