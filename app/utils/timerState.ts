/**
 * Estado dos timers pelo horário de término, em funções puras (sem Vue).
 *
 * Enquanto corre, um timer guarda só o horário em que acaba (`endsAt`, em ms
 * desde 1970); o que falta é sempre calculado a partir do relógio. Parado, ele
 * guarda os segundos que faltam (`remainingS`). Assim a contagem não atrasa
 * quando o navegador desacelera uma aba em segundo plano, sobrevive a um
 * recarregar da página e pode ser copiada para outra janela sem acumular erro.
 */

/** Segundos inteiros que faltam até `endsAt`, nunca negativos. */
export function remainingSeconds(endsAt: number, now: number): number {
  return Math.max(0, Math.ceil((endsAt - now) / 1000))
}

/** O que outra janela precisa para mostrar o mesmo timer. */
export interface SyncedTimer {
  timerId: number
  name: string
  /** Duração (s) para onde o reset volta, quando definida. */
  duration?: number
  running: boolean
  /** Correndo: horário de término. */
  endsAt?: number
  /** Parado: segundos que faltam. */
  remainingS?: number
}

export interface SyncedTimers {
  v: 1
  timers: SyncedTimer[]
}

/** Campos de um timer na lista do Time Walk que entram na sincronização. */
export interface TimerLike {
  timerId: number
  name: string
  duration?: number
  currentTime: number
  endsAt: number | null
}

export function toSyncedTimer(t: TimerLike): SyncedTimer {
  const base: SyncedTimer = { timerId: t.timerId, name: t.name, running: t.endsAt !== null }
  if (t.duration !== undefined) base.duration = t.duration
  if (t.endsAt !== null) base.endsAt = t.endsAt
  else base.remainingS = t.currentTime
  return base
}

/**
 * Texto salvo no navegador. Não muda a cada segundo enquanto um timer corre
 * (só `endsAt` entra), então só é regravado quando alguém mexe nos timers.
 */
export function serializeTimers(list: readonly TimerLike[]): string {
  const state: SyncedTimers = { v: 1, timers: list.map(toSyncedTimer) }
  return JSON.stringify(state)
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v)
}

/** Lê o texto salvo; devolve `null` se estiver ausente, corrompido ou em formato desconhecido. */
export function parseTimers(raw: string | null | undefined): SyncedTimers | null {
  if (!raw) return null
  let data: unknown
  try {
    data = JSON.parse(raw)
  }
  catch {
    return null
  }
  if (!data || typeof data !== 'object') return null
  const { v, timers } = data as { v?: unknown, timers?: unknown }
  if (v !== 1 || !Array.isArray(timers)) return null

  const out: SyncedTimer[] = []
  const seen = new Set<number>()
  for (const item of timers) {
    if (!item || typeof item !== 'object') continue
    const t = item as Record<string, unknown>
    if (!isFiniteNumber(t.timerId) || !Number.isInteger(t.timerId) || t.timerId < 0 || seen.has(t.timerId)) continue
    const running = t.running === true && isFiniteNumber(t.endsAt)
    const timer: SyncedTimer = {
      timerId: t.timerId,
      name: typeof t.name === 'string' ? t.name : '',
      running,
    }
    if (isFiniteNumber(t.duration) && t.duration >= 0) timer.duration = Math.round(t.duration)
    if (running) timer.endsAt = t.endsAt as number
    else timer.remainingS = isFiniteNumber(t.remainingS) ? Math.max(0, Math.round(t.remainingS)) : (timer.duration ?? 0)
    seen.add(t.timerId)
    out.push(timer)
  }
  return { v: 1, timers: out }
}

/**
 * Estado de um timer no formato que o telão vai receber (`TimerState` do
 * contrato `TelaoFeed`): quem recebe calcula o que falta pelo próprio relógio.
 */
export interface TimerFeedState {
  label: string
  durationS: number
  running: boolean
  endsAt?: number
  remainingS?: number
  sentAt: number
}

export function toFeedState(t: TimerLike, now: number, fallbackDurationS = 50 * 60): TimerFeedState {
  const synced = toSyncedTimer(t)
  const state: TimerFeedState = {
    label: t.name,
    durationS: t.duration ?? fallbackDurationS,
    running: synced.running,
    sentAt: now,
  }
  if (synced.endsAt !== undefined) state.endsAt = synced.endsAt
  if (synced.remainingS !== undefined) state.remainingS = synced.remainingS
  return state
}
