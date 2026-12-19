import { describe, it, expect } from 'vitest'
import { parseTimers, remainingSeconds, serializeTimers, toFeedState, toSyncedTimer } from '../../app/utils/timerState'

const base = { timerId: 0, name: 'Rodada 1', currentTime: 3000, endsAt: null as number | null }

describe('remainingSeconds', () => {
  it('arredonda para cima e nunca fica negativo', () => {
    expect(remainingSeconds(10_000, 0)).toBe(10)
    expect(remainingSeconds(10_000, 1)).toBe(10)
    expect(remainingSeconds(10_000, 999)).toBe(10)
    expect(remainingSeconds(10_000, 1000)).toBe(9)
    expect(remainingSeconds(10_000, 10_000)).toBe(0)
    expect(remainingSeconds(10_000, 60_000)).toBe(0)
  })
})

describe('toSyncedTimer / serializeTimers', () => {
  it('parado guarda o que falta; correndo guarda só o horário de término', () => {
    expect(toSyncedTimer(base)).toEqual({ timerId: 0, name: 'Rodada 1', running: false, remainingS: 3000 })
    expect(toSyncedTimer({ ...base, endsAt: 123, duration: 600 })).toEqual({ timerId: 0, name: 'Rodada 1', running: true, endsAt: 123, duration: 600 })
  })

  it('o texto não muda com a contagem de quem está correndo', () => {
    const a = serializeTimers([{ ...base, endsAt: 5000, currentTime: 10 }])
    const b = serializeTimers([{ ...base, endsAt: 5000, currentTime: 9 }])
    expect(a).toBe(b)
  })
})

describe('parseTimers', () => {
  it('volta o que serializeTimers gravou', () => {
    const raw = serializeTimers([base, { ...base, timerId: 3, name: '', endsAt: 99, duration: 60 }])
    expect(parseTimers(raw)).toEqual({
      v: 1,
      timers: [
        { timerId: 0, name: 'Rodada 1', running: false, remainingS: 3000 },
        { timerId: 3, name: '', running: true, endsAt: 99, duration: 60 },
      ],
    })
  })

  it('recusa texto vazio, corrompido ou de outra versão', () => {
    expect(parseTimers(null)).toBeNull()
    expect(parseTimers('')).toBeNull()
    expect(parseTimers('{')).toBeNull()
    expect(parseTimers('[]')).toBeNull()
    expect(parseTimers(JSON.stringify({ v: 2, timers: [] }))).toBeNull()
  })

  it('descarta itens inválidos ou repetidos e completa o que falta', () => {
    const raw = JSON.stringify({
      v: 1,
      timers: [
        null,
        { timerId: -1 },
        { timerId: 1.5 },
        { timerId: 2, name: 7, running: true },
        { timerId: 2, name: 'repetido' },
        { timerId: 4, duration: 600 },
      ],
    })
    expect(parseTimers(raw)!.timers).toEqual([
      { timerId: 2, name: '', running: false, remainingS: 0 },
      { timerId: 4, name: '', running: false, duration: 600, remainingS: 600 },
    ])
  })
})

describe('toFeedState', () => {
  it('monta o estado do timer para o telão', () => {
    expect(toFeedState({ ...base, endsAt: 9000, duration: 600 }, 1000)).toEqual({ label: 'Rodada 1', durationS: 600, running: true, endsAt: 9000, sentAt: 1000 })
    expect(toFeedState(base, 1000)).toEqual({ label: 'Rodada 1', durationS: 3000, running: false, remainingS: 3000, sentAt: 1000 })
  })
})

describe('modo crescente', () => {
  it('elapsedSeconds arredonda para baixo e nunca fica negativo', async () => {
    const { elapsedSeconds, shownSeconds } = await import('../../app/utils/timerState')
    expect(elapsedSeconds(10_000, 10_000)).toBe(0)
    expect(elapsedSeconds(10_000, 10_999)).toBe(0)
    expect(elapsedSeconds(10_000, 11_000)).toBe(1)
    expect(elapsedSeconds(10_000, 0)).toBe(0)
    expect(shownSeconds(10_000, 4000, false)).toBe(6)
    expect(shownSeconds(10_000, 14_000, true)).toBe(4)
  })

  it('countUp entra na sincronização e no estado do telão', () => {
    const t = { ...base, countUp: true, currentTime: 0, endsAt: 1000 }
    expect(toSyncedTimer(t)).toEqual({ timerId: 0, name: 'Rodada 1', countUp: true, running: true, endsAt: 1000 })
    expect(parseTimers(serializeTimers([t]))!.timers[0]).toEqual({ timerId: 0, name: 'Rodada 1', countUp: true, running: true, endsAt: 1000 })
    expect(toFeedState(t, 5000).countUp).toBe(true)
    expect(toSyncedTimer(base).countUp).toBeUndefined()
  })
})
