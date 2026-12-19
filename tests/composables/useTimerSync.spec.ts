import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { effectScope, nextTick } from 'vue'
import { useTimer } from '../../app/composables/useTimer'
import { _resetForTesting, useTimerList } from '../../app/composables/useTimerList'
import { useTimerSync } from '../../app/composables/useTimerSync'
import { parseTimers, serializeTimers } from '../../app/utils/timerState'

// vi.mock sobe para o topo do arquivo: o useSound já chega simulado.

const soundMock = vi.hoisted(() => ({
  isMuted: { value: false },
  toggleMute: vi.fn(),
  playAlarm: vi.fn(),
}))

vi.mock('../../app/composables/useSound', () => ({
  useSound: () => soundMock,
}))

const KEY = 'teste:timers'

function memoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    get length() { return data.size },
    clear: () => data.clear(),
    getItem: k => data.get(k) ?? null,
    key: i => [...data.keys()][i] ?? null,
    removeItem: (k) => { data.delete(k) },
    setItem: (k, v) => { data.set(k, String(v)) },
  }
}

/** Janela falsa: guarda o ouvinte do evento `storage` para o teste disparar. */
function fakeTarget() {
  const listeners = new Set<(e: StorageEvent) => void>()
  return {
    addEventListener: (_: string, fn: EventListener) => listeners.add(fn as (e: StorageEvent) => void),
    removeEventListener: (_: string, fn: EventListener) => listeners.delete(fn as (e: StorageEvent) => void),
    fire(newValue: string | null, key = KEY) {
      for (const fn of listeners) fn({ key, newValue } as StorageEvent)
    },
    get count() { return listeners.size },
  }
}

describe('useTimerSync', () => {
  let storage: Storage
  let target: ReturnType<typeof fakeTarget>
  let stop: () => void
  let scope: ReturnType<typeof effectScope>

  beforeEach(() => {
    _resetForTesting()
    soundMock.playAlarm.mockClear()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-15T12:00:00Z'))
    storage = memoryStorage()
    target = fakeTarget()
    scope = effectScope()
    stop = () => {}
  })

  afterEach(() => {
    stop()
    scope.stop()
    vi.useRealTimers()
  })

  function start() {
    stop = useTimerSync({ storageKey: KEY, storage, target })
  }

  it('sem nada salvo, grava a lista atual', () => {
    start()
    expect(parseTimers(storage.getItem(KEY))!.timers).toEqual([{ timerId: 0, name: '', running: false, remainingS: 3000 }])
  })

  it('ao abrir, volta os timers salvos, inclusive os que estavam correndo', () => {
    const now = Date.now()
    storage.setItem(KEY, JSON.stringify({ v: 1, timers: [
      { timerId: 0, name: 'Rodada 2', running: true, endsAt: now + 90_000, duration: 3000 },
      { timerId: 5, name: 'Top 4', running: false, remainingS: 1200 },
    ] }))
    start()
    const { timers } = useTimerList()
    expect(timers.value.map(t => [t.timerId, t.name, t.currentTime, t.interval !== null])).toEqual([
      [0, 'Rodada 2', 90, true],
      [5, 'Top 4', 1200, false],
    ])
    vi.advanceTimersByTime(30_000)
    expect(timers.value[0]!.currentTime).toBe(60)

    // O próximo timer criado não repete o id 5.
    useTimerList().addTimer()
    expect(timers.value.at(-1)!.timerId).toBe(6)
  })

  it('timer que acabou com a página fechada fica em 00:00 sem tocar o alarme', () => {
    storage.setItem(KEY, JSON.stringify({ v: 1, timers: [{ timerId: 0, name: '', running: true, endsAt: Date.now() - 5000 }] }))
    start()
    scope.run(() => useTimer(0))
    const t = useTimerList().timers.value[0]!
    expect(t.currentTime).toBe(0)
    expect(t.interval).toBeNull()
    expect(t.isAlarming).toBe(true)
    expect(soundMock.playAlarm).not.toHaveBeenCalled()
  })

  it('modo crescente: volta contando a partir de quando marcava 00:00, sem tocar alarme', () => {
    const now = Date.now()
    storage.setItem(KEY, JSON.stringify({ v: 1, timers: [{ timerId: 0, name: 'Finais', countUp: true, running: true, endsAt: now - 125_000 }] }))
    start()
    scope.run(() => useTimer(0))
    const t = useTimerList().timers.value[0]!
    expect(t.countUp).toBe(true)
    expect(t.currentTime).toBe(125)
    expect(t.interval).not.toBeNull()
    vi.advanceTimersByTime(5000)
    expect(t.currentTime).toBe(130)
    expect(t.isAlarming).toBe(false)
  })

  it('grava quando alguém mexe, mas não a cada segundo da contagem', async () => {
    start()
    let timer!: ReturnType<typeof useTimer>
    scope.run(() => { timer = useTimer(0) })
    const setItem = vi.spyOn(storage, 'setItem')

    timer.startTimer()
    await nextTick()
    expect(setItem).toHaveBeenCalledTimes(1)
    expect(parseTimers(storage.getItem(KEY))!.timers[0]).toMatchObject({ running: true, endsAt: Date.now() + 3000 * 1000 })

    vi.advanceTimersByTime(10_000)
    await nextTick()
    expect(setItem).toHaveBeenCalledTimes(1)

    timer.name.value = 'Rodada 3'
    await nextTick()
    expect(setItem).toHaveBeenCalledTimes(2)
  })

  it('aplica o que outra aba gravou, sem gravar de volta', async () => {
    start()
    let timer!: ReturnType<typeof useTimer>
    scope.run(() => { timer = useTimer(0) })
    const setItem = vi.spyOn(storage, 'setItem')
    const endsAt = Date.now() + 120_000

    target.fire(JSON.stringify({ v: 1, timers: [
      { timerId: 0, name: 'Rodada 1', running: true, endsAt },
      { timerId: 1, name: 'Mesa 9', running: false, remainingS: 300 },
    ] }))
    await nextTick()
    expect(timer.currentTime.value).toBe(120)
    expect(timer.endsAt.value).toBe(endsAt)
    expect(timer.name.value).toBe('Rodada 1')
    expect(useTimerList().timers.value).toHaveLength(2)
    expect(setItem).not.toHaveBeenCalled()

    // A outra aba pausa.
    target.fire(JSON.stringify({ v: 1, timers: [{ timerId: 0, name: 'Rodada 1', running: false, remainingS: 100 }] }))
    await nextTick()
    expect(timer.interval.value).toBeNull()
    expect(timer.currentTime.value).toBe(100)
    expect(useTimerList().timers.value).toHaveLength(1)
    expect(setItem).not.toHaveBeenCalled()
  })

  it('toca o alarme quando outra aba manda 00:00', async () => {
    start()
    scope.run(() => useTimer(0))
    target.fire(JSON.stringify({ v: 1, timers: [{ timerId: 0, name: '', running: false, remainingS: 0 }] }))
    expect(soundMock.playAlarm).toHaveBeenCalledTimes(1)
  })

  it('ignora outras chaves, texto inválido e limpeza do armazenamento', () => {
    start()
    const before = serializeTimers(useTimerList().timers.value)
    target.fire(JSON.stringify({ v: 1, timers: [] }), 'outra')
    target.fire('{')
    target.fire(null)
    expect(serializeTimers(useTimerList().timers.value)).toBe(before)
  })

  it('chamar de novo com a mesma chave não liga duas vezes; desligar remove o ouvinte', () => {
    start()
    const again = useTimerSync({ storageKey: KEY, storage, target })
    expect(again).toBe(stop)
    expect(target.count).toBe(1)
    stop()
    expect(target.count).toBe(0)
  })
})
