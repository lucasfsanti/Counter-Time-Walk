// https://nuxt.com/docs/api/configuration/nuxt-config
// O Time Walk roda sozinho (timer.countergamehouse.com.br) e também entra nos
// pareadores como layer, pelo npm: extends: ['@countergamehouse/time-walk'].
// A identidade visual (fontes, cores, tema do Nuxt UI, imagens da marca, tema
// claro, ícones internos do Nuxt UI) vem do layer @countergamehouse/components.
import pkg from './package.json';
export default defineNuxtConfig({
  extends: ['@countergamehouse/components'],

  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxt/eslint',
    '@nuxt/hints',
    '@nuxt/image',
    '@nuxt/ui',
    '@nuxt/fonts',
  ],

  // Tema claro único (vem do layer de identidade); só a chave do navegador é do Time Walk.
  colorMode: { storageKey: 'time-walk-color-mode' },

  // Ícones do timer, empacotados no build para funcionar sem internet. Ficam
  // listados porque, quando o Time Walk vem do npm, o scan do app não olha
  // dentro do node_modules. Ícone novo no Time Walk entra aqui também.
  icon: {
    clientBundle: {
      icons: [
        'ic:round-add',
        'ic:round-delete',
        'ic:round-keyboard',
        'ic:round-minus',
        'ic:round-picture-in-picture-alt',
        'ic:round-play-arrow',
        'ic:round-replay',
        'ic:round-volume-off',
        'ic:round-volume-up',
        'material-symbols:pause-rounded',
      ],
    },
  },

  runtimeConfig: {
    public: {
      // No deploy, a versão vem da tag da release (APP_VERSION); fora dele, do package.json.
      version: (process.env.APP_VERSION || pkg.version).replace(/^v/, ''),
    },
  },

  app: {
    head: {
      title: 'Counter Time Walk', // default fallback title
      htmlAttrs: {
        lang: 'pt-br',
      },
      link: [
        { rel: 'icon', type: 'image/png', href: (import.meta.env.NUXT_APP_BASE_URL ? import.meta.env.NUXT_APP_BASE_URL : '/') + 'favicon.png' },
      ],
    },
  },
})
