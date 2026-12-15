<template>
  <UApp>
    <div class="tw-app">
      <header class="tw-top">
        <div class="tw-top__in">
          <img :src="submarca" alt="Counter Game House" class="tw-top__brand">
          <div class="tw-top__app">
            <img :src="iconeC" alt="">
            <span><small>Timer de rodada</small><b>Time Walk</b></span>
          </div>

          <div class="tw-top__acts">
            <UTooltip arrow text="Adicionar timer (n)">
              <UButton icon="ic:round-add" label="Timer" class="tw-top__add" aria-label="Adicionar timer" @click="addTimer()" />
            </UTooltip>

            <UTooltip arrow :text="isSupported ? (isOpen ? 'Fechar picture-in-picture' : 'Picture-in-picture') : 'Requer Chrome ou Edge 116+'">
              <UButton
                icon="ic:round-picture-in-picture-alt"
                color="neutral"
                variant="ghost"
                class="tw-top__btn"
                :class="{ on: isOpen }"
                aria-label="Picture-in-picture"
                :disabled="!isSupported"
                @click="isOpen ? closePiP() : openPiP()"
              />
            </UTooltip>

            <UTooltip arrow :text="isMuted ? 'Ativar sons' : 'Mutar sons'">
              <UButton
                color="neutral"
                variant="ghost"
                class="tw-top__btn"
                :class="{ on: isMuted }"
                :aria-label="isMuted ? 'Ativar sons' : 'Mutar sons'"
                @click="toggleMute()"
              >
                <template #leading="{ ui }">
                  <UIcon name="ic:round-volume-up" :class="ui.leadingIcon({ class: [isMuted && 'hidden'] })" />
                  <UIcon name="ic:round-volume-off" :class="ui.leadingIcon({ class: [!isMuted && 'hidden'] })" />
                </template>
              </UButton>
            </UTooltip>

            <UModal title="Atalhos de teclado">
              <UTooltip arrow text="Atalhos de teclado">
                <UButton icon="ic:round-keyboard" color="neutral" variant="ghost" class="tw-top__btn" aria-label="Atalhos de teclado" />
              </UTooltip>

              <template #body>
                <dl class="tw-keys text-sm space-y-2">
                    <div class="flex items-center justify-between gap-4">
                      <dt><kbd>espaço</kbd></dt>
                      <dd class="text-muted">iniciar/pausar timer selecionado</dd>
                    </div>
                    <div class="flex items-center justify-between gap-4">
                      <dt><kbd>r</kbd></dt>
                      <dd class="text-muted">reiniciar timer selecionado</dd>
                    </div>
                    <div class="flex items-center justify-between gap-4">
                      <dt><kbd>↑</kbd> / <kbd>↓</kbd></dt>
                      <dd class="text-muted">+30s / -30s no timer selecionado</dd>
                    </div>
                    <div class="flex items-center justify-between gap-4">
                      <dt><kbd>←</kbd> / <kbd>→</kbd></dt>
                      <dd class="text-muted">selecionar timer anterior/próximo</dd>
                    </div>
                    <div class="flex items-center justify-between gap-4">
                      <dt><kbd>1</kbd>-<kbd>9</kbd></dt>
                      <dd class="text-muted">selecionar o timer com esse número</dd>
                    </div>
                    <div class="flex items-center justify-between gap-4">
                      <dt><kbd>n</kbd></dt>
                      <dd class="text-muted">adicionar timer</dd>
                    </div>
                    <div class="flex items-center justify-between gap-4">
                      <dt><kbd>e</kbd></dt>
                      <dd class="text-muted">editar nome do timer selecionado</dd>
                    </div>
                    <div class="flex items-center justify-between gap-4">
                      <dt><kbd>p</kbd></dt>
                      <dd class="text-muted">abrir/fechar picture-in-picture</dd>
                    </div>
                    <div class="flex items-center justify-between gap-4">
                      <dt><kbd>m</kbd></dt>
                      <dd class="text-muted">mutar/ativar sons</dd>
                    </div>
                  </dl>
                  <p class="text-xs text-muted mt-4">Passe o mouse sobre um timer, ou use as setas/números, para selecioná-lo.</p>
              </template>
            </UModal>
          </div>
        </div>
      </header>

      <main class="tw-main">
        <NuxtPage />
      </main>

      <footer class="tw-foot">
        <div class="tw-foot__in">
          <span><b>Counter Game House</b> · Time Walk v{{ config.public.version }}</span>
          <span>
            desenvolvido por
            <a href="https://lucasfsanti.dev" target="_blank" rel="noopener">Lucas Santiago</a>
            · <a href="https://github.com/lucasfsanti/Counter-Time-Walk" target="_blank" rel="noopener">GitHub</a>
          </span>
        </div>
      </footer>
    </div>
  </UApp>
</template>

<script setup lang="ts">
import iconeC from '@countergamehouse/components/app/assets/img/brand/icone-c.png'
import submarca from '@countergamehouse/components/app/assets/img/brand/submarca-escura.png'

useHead({
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { name: 'theme-color', content: '#1E172D' },
  ],
  link: [
    { rel: 'icon', type: 'image/png', href: (import.meta.env.NUXT_APP_BASE_URL ? import.meta.env.NUXT_APP_BASE_URL : '/') + 'favicon.png' },
  ],
  htmlAttrs: {
    lang: 'pt-br',
  },
})

const config = useRuntimeConfig()

// Timers salvos no navegador e iguais em todas as abas e janelas.
useTimerSync({ storageKey: 'time-walk:timers:v1' })

const { addTimer } = useTimerList()

const { isOpen, isSupported, openPiP, closePiP } = usePiP()
const { isMuted, toggleMute } = useSound()

useKeyboardShortcuts()
</script>

<style scoped>
.tw-app { min-height: 100vh; display: flex; flex-direction: column; }

.tw-top { position: sticky; top: 0; z-index: 30; background: var(--dark); color: var(--branco); }
.tw-top__in { max-width: 1600px; margin: 0 auto; padding: 12px 32px; display: flex; align-items: center; gap: 10px 14px; }
.tw-top__brand { height: 42px; width: auto; display: block; }
.tw-top__app { display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 5px 18px 5px 5px; border-radius: 999px;
  border: 2px solid rgba(255, 255, 255, .25); background: rgba(255, 255, 255, .05); color: var(--branco); white-space: nowrap; }
.tw-top__app img { width: 34px; height: 34px; }
.tw-top__app small { display: block; font: 600 10px/1 var(--f-sans); letter-spacing: .18em; text-transform: uppercase; color: var(--claro-2); margin-bottom: 4px; }
.tw-top__app b { display: block; font: 400 19px/1 var(--f-display); letter-spacing: .04em; text-transform: uppercase; }
.tw-top__acts { margin-left: auto; display: flex; align-items: center; gap: 8px; }
.tw-top__add { margin-right: 6px; }
/* Botões redondos de contorno claro, como os da conta e do envio no pareador. */
.tw-top__btn { justify-content: center; width: 44px; height: 44px; padding: 0; border-radius: 999px; border: 2px solid rgba(255, 255, 255, .25); background: transparent; color: var(--branco); }
.tw-top__btn:hover:not(:disabled) { border-color: var(--amarelo); background: rgba(255, 255, 255, .08); color: var(--branco); }
.tw-top__btn.on { border-color: var(--amarelo); color: var(--amarelo); }
.tw-top__btn:disabled { opacity: .4; }

.tw-keys kbd { display: inline-flex; align-items: center; justify-content: center; min-width: 28px; height: 26px; padding: 0 8px; border: 2px solid var(--dark); border-bottom-width: 4px;
  border-radius: 8px; background: var(--nevoa); font: 700 12px/1 var(--f-num); color: var(--dark); }
.tw-keys dd { text-align: right; }

.tw-main { flex: 1; display: flex; flex-direction: column; justify-content: center; }

.tw-foot { background: var(--dark); color: var(--claro-2); border-top: 3px solid #000; }
.tw-foot__in { max-width: 1360px; margin: 0 auto; padding: 18px 32px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 24px; font: 500 13px/1.4 var(--f-sans); }
.tw-foot b { color: var(--branco); font-weight: 600; }
.tw-foot a { color: var(--branco); text-decoration: underline; text-underline-offset: 2px; }
.tw-foot a:hover { color: var(--amarelo); }

/* Celular: só o selo do app e os botões em ícone. */
@media (max-width: 720px) {
  .tw-top__in { padding: 8px 12px; gap: 8px; }
  .tw-top__brand { display: none; }
  .tw-top__app { min-height: 44px; gap: 8px; padding: 4px 14px 4px 4px; }
  .tw-top__app img { width: 30px; height: 30px; }
  .tw-top__app small { font-size: 9px; letter-spacing: .12em; margin-bottom: 3px; }
  .tw-top__app b { font-size: 17px; }
  .tw-top__acts { gap: 6px; }
  .tw-top__add { margin-right: 0; }
  .tw-top__add :deep([data-slot="label"]) { display: none; }
  .tw-foot__in { padding: 14px 16px; }
}
@media (max-width: 420px) { .tw-top__app small { display: none; } .tw-top__btn { width: 40px; height: 40px; } }
</style>
