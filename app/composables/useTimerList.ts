import { ref } from 'vue'
import { getColorPalette } from '../utils/colorPalettes.js'
import { remainingSeconds, type SyncedTimer } from '../utils/timerState'

const DEFAULT_DURATION = 50 * 60
/** Intervalo do relógio na tela. A contagem vem do horário de término, então ele só define a fluidez. */
const TICK_MS = 250

interface ColorPalette {
  border: string
  text: string
  accent: string
}

export interface TimerEntry {
  timerId: number
  palette: ColorPalette
  /** Segundos que faltam, como aparecem na tela. Enquanto corre, sai de `endsAt`. */
  currentTime: number
  /** Relógio da tela: diferente de `null` enquanto o timer corre. */
  interval: ReturnType<typeof setInterval> | null
  /** Horário de término (ms desde 1970) enquanto corre; `null` parado. */
  endsAt: number | null
  isAlarming: boolean
  name: string
  /** Duração (s) usada pelo reset. Permite que apps que usam o Time Walk como layer definam o tempo da rodada. */
  duration?: number
}

export interface AddTimerOptions {
  duration?: number
  name?: string
}

let nextId = 1

function newEntry(timerId: number, duration = DEFAULT_DURATION, name = ''): TimerEntry {
  return { timerId, palette: getColorPalette(timerId), currentTime: duration, interval: null, endsAt: null, isAlarming: false, name }
}

const timers = ref<TimerEntry[]>([newEntry(0)])

/** Acerta `currentTime` pelo horário de término. */
function tick(entry: TimerEntry) {
  if (entry.endsAt === null) return
  const left = remainingSeconds(entry.endsAt, Date.now())
  if (left !== entry.currentTime) entry.currentTime = left
}

/**
 * Começa a contagem: o término é agora + o que falta. Não faz nada se já
 * estiver correndo. O relógio da tela só redesenha; atrasos do navegador (aba
 * em segundo plano) não atrasam o timer.
 */
export function startEntry(entry: TimerEntry, endsAt?: number) {
  if (entry.interval !== null) {
    if (endsAt !== undefined && endsAt !== entry.endsAt) {
      entry.endsAt = endsAt
      tick(entry)
    }
    return
  }
  entry.endsAt = endsAt ?? Date.now() + entry.currentTime * 1000
  // A entrada pode estar dentro de um proxy reativo: o intervalo busca a versão atual.
  const id = entry.timerId
  entry.interval = setInterval(() => {
    const current = timers.value.find(t => t.timerId === id)
    if (!current) return
    tick(current)
    // Sem nenhum <Timer> na tela ninguém para a contagem em 00:00: para aqui.
    if (current.currentTime === 0 && current.interval !== null) stopEntry(current)
  }, TICK_MS)
  tick(entry)
}

/** Para a contagem, guardando o que falta. */
export function stopEntry(entry: TimerEntry) {
  tick(entry)
  if (entry.interval !== null) {
    clearInterval(entry.interval)
    entry.interval = null
  }
  entry.endsAt = null
}

/** Muda o que falta. Correndo, empurra o horário de término junto. */
export function setRemaining(entry: TimerEntry, seconds: number) {
  if (entry.endsAt !== null) entry.endsAt += (seconds - entry.currentTime) * 1000
  entry.currentTime = seconds
}

export function useTimerList() {
  function addTimer(options: AddTimerOptions = {}) {
    const duration = options.duration ?? DEFAULT_DURATION
    timers.value.push({ ...newEntry(nextId, duration, options.name ?? ''), duration })
    nextId++
  }

  function removeTimer(timerId: number) {
    const index = timers.value.findIndex(t => t.timerId === timerId)
    if (index !== -1) {
      if (timers.value[index]!.interval !== null) {
        clearInterval(timers.value[index]!.interval!)
      }
      timers.value.splice(index, 1)
    }
  }

  return { timers, addTimer, removeTimer }
}

/** Garante que o próximo timer criado não repita um id que veio de outra janela. */
export function reserveTimerId(timerId: number) {
  if (timerId >= nextId) nextId = timerId + 1
}

/**
 * Deixa a lista igual à de outra janela (ou à que ficou salva no navegador).
 * Com `quiet`, um timer que acabou enquanto a página estava fechada fica em
 * 00:00 sem tocar o alarme.
 */
export function applySyncedTimers(list: readonly SyncedTimer[], options: { quiet?: boolean } = {}) {
  const now = Date.now()
  const old = timers.value
  const wanted = new Set(list.map(s => s.timerId))
  for (const t of old) {
    if (!wanted.has(t.timerId) && t.interval !== null) clearInterval(t.interval)
  }
  const sameIds = old.length === list.length && list.every((s, i) => old[i]!.timerId === s.timerId)
  if (!sameIds) {
    timers.value = list.map(s => old.find(t => t.timerId === s.timerId) ?? newEntry(s.timerId, s.duration ?? DEFAULT_DURATION, s.name))
  }

  for (const s of list) {
    const e = timers.value.find(t => t.timerId === s.timerId)!
    if (e.name !== s.name) e.name = s.name
    if (s.duration !== undefined && e.duration !== s.duration) e.duration = s.duration

    const left = s.running && s.endsAt !== undefined ? remainingSeconds(s.endsAt, now) : (s.remainingS ?? 0)
    if (s.running && left > 0) {
      e.isAlarming = false
      if (e.interval === null) e.currentTime = left
      startEntry(e, s.endsAt)
      continue
    }
    if (e.interval !== null) {
      clearInterval(e.interval)
      e.interval = null
    }
    e.endsAt = null
    if (left > 0) e.isAlarming = false
    else if (options.quiet) e.isAlarming = true
    e.currentTime = left
  }

  for (const s of list) reserveTimerId(s.timerId)
}

export function _resetForTesting() {
  for (const t of timers.value) if (t.interval !== null) clearInterval(t.interval)
  timers.value = [newEntry(0)]
  nextId = 1
}
