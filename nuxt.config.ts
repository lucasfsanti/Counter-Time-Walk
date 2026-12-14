// https://nuxt.com/docs/api/configuration/nuxt-config
import pkg from './package.json';
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxt/eslint',
    '@nuxt/hints',
    '@nuxt/image',
    '@nuxt/ui',
    '@nuxt/fonts',
  ],

  // Tema único, como no Pareador Commander e nas Ligas da Counter (sem alternar claro/escuro).
  colorMode: { preference: 'light', fallback: 'light', storageKey: 'time-walk-color-mode' },

  // As fontes (Anton, Jost, Montserrat) vêm do npm via @fontsource e entram no
  // build; nenhum provedor externo é consultado (o timer precisa rodar offline).
  fonts: {
    providers: { google: false, googleicons: false, bunny: false, fontshare: false, fontsource: false, adobe: false },
  },

  // Empacota os ícones no build para funcionar sem internet no local do evento.
  icon: {
    clientBundle: {
      scan: true,
      sizeLimitKb: 256,
      // Ícones internos do Nuxt UI (não aparecem no código do app).
      icons: ['lucide:x', 'lucide:loader-circle'],
    },
  },
  runtimeConfig: {
    public: {
      version: pkg.version,
    },
  },
  css: ['~/assets/css/main.css'],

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