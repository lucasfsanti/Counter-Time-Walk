import { effectScope, getCurrentInstance, onMounted, watch } from 'vue'
import { applySyncedTimers, useTimerList } from './useTimerList'
import { parseTimers, serializeTimers } from '../utils/timerState'

export interface TimerSyncOptions {
  /** Chave no localStorage. Cada app usa a sua (ex.: `time-walk:timers:v1`). */
  storageKey: string
  /** Para testes: outro armazenamento no lugar do localStorage. */
  storage?: Storage
  /** Para testes: quem dispara o evento `storage` (padrão: `window`). */
  target?: Pick<Window, 'addEventListener' | 'removeEventListener'>
}

const active = new Map<string, () => void>()

function defaultStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  }
  catch {
    return null // navegação privada ou armazenamento bloqueado
  }
}

/**
 * Guarda os timers no navegador e os mantém iguais em todas as abas e janelas
 * do mesmo endereço.
 *
 * Salva só o horário de término de quem está correndo, então o texto salvo não
 * muda a cada segundo: cada janela calcula a contagem pelo próprio relógio.
 * Ao abrir a página, os timers voltam como estavam (os que correram até o fim
 * com a página fechada ficam em 00:00, sem tocar o alarme).
 *
 * Nada é ligado sozinho: cada app chama uma vez, com a sua chave. Devolve a
 * função que desliga.
 */
export function useTimerSync(options: TimerSyncOptions): () => void {
  const key = options.storageKey
  const existing = active.get(key)
  if (existing) return existing

  const storage = options.storage ?? defaultStorage()
  const target = options.target ?? (typeof window === 'undefined' ? null : window)
  if (!storage || !target) return () => {}

  const { timers } = useTimerList()
  let lastRaw: string | null = null
  let applying = false

  function write(raw: string) {
    try {
      storage!.setItem(key, raw)
    }
    catch {
      // cota cheia ou armazenamento bloqueado: segue só nesta janela
    }
  }

  function apply(raw: string | null, quiet: boolean): boolean {
    const state = parseTimers(raw)
    if (!state) return false
    applying = true
    try {
      applySyncedTimers(state.timers, { quiet })
    }
    finally {
      applying = false
    }
    lastRaw = serializeTimers(timers.value)
    return true
  }

  const scope = effectScope(true)
  let started = false
  let stopped = false

  function onStorage(event: StorageEvent) {
    if (event.key !== key || event.newValue === null || event.newValue === lastRaw) return
    if (event.storageArea && event.storageArea !== storage) return
    apply(event.newValue, false)
  }

  function begin() {
    if (started || stopped) return
    started = true

    let saved: string | null = null
    try {
      saved = storage!.getItem(key)
    }
    catch {
      saved = null
    }
    if (!apply(saved, true)) {
      lastRaw = serializeTimers(timers.value)
      write(lastRaw)
    }

    scope.run(() => {
      watch(() => serializeTimers(timers.value), (raw) => {
        if (applying || raw === lastRaw) return
        lastRaw = raw
        write(raw)
      })
    })
    target!.addEventListener('storage', onStorage as EventListener)
  }

  // A página do Time Walk vem pré-renderizada: o estado salvo só entra depois
  // da hidratação, senão o Vue mantém atributos do HTML gerado (ex.: o botão
  // de iniciar habilitado com o timer correndo).
  const instance = getCurrentInstance()
  if (instance && !instance.isMounted) onMounted(begin)
  else begin()

  function stop() {
    stopped = true
    target!.removeEventListener('storage', onStorage as EventListener)
    scope.stop()
    active.delete(key)
  }
  active.set(key, stop)
  return stop
}
