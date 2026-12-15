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

  runtimeConfig: {
    public: {
      version: pkg.version,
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
