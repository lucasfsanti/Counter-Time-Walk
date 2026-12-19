import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { effectScope } from 'vue'

const soundMock = vi.hoisted(() => ({
  isMuted: { value: false },
  toggleMute: vi.fn(),
  playAlarm: vi.fn(),
}))

vi.mock('../../app/composables/useSound', () => ({
  useSound: () => soundMock,
}))

import { useTimer } from '../../app/composables/useTimer'
import { _resetForTesting, startEntry, useTimerList } from '../../app/composables/useTimerList'

describe('useTimer', () => {
  let scope: ReturnType<typeof effectScope>
  let timer: ReturnType<typeof useTimer>

  beforeEach(() => {
    _resetForTesting()
    soundMock.playAlarm.mockClear()
    vi.useFakeTimers()
    scope = effectScope()
    scope.run(() => {
      timer = useTimer(0)
    })
  })

  afterEach(() => {
    scope.stop()
    vi.useRealTimers()
  })

  it('initialises at 50 minutes (3000 seconds)', () => {
    expect(timer.currentTime.value).toBe(3000)
    expect(timer.minutes.value).toBe('50')
    expect(timer.seconds.value).toBe('00')
  })

  it('startTimer sets interval and decrements currentTime each second', () => {
    timer.startTimer()
    expect(timer.interval.value).not.toBeNull()
    vi.advanceTimersByTime(3000)
    expect(timer.currentTime.value).toBe(2997)
  })

  it('startTimer is idempotent — a second call does not double-decrement', () => {
    timer.startTimer()
    timer.startTimer()
    vi.advanceTimersByTime(3000)
    expect(timer.currentTime.value).toBe(2997)
  })

  it('stopTimer clears interval and halts countdown', () => {
    timer.startTimer()
    vi.advanceTimersByTime(2000)
    timer.stopTimer()
    expect(timer.interval.value).toBeNull()
    vi.advanceTimersByTime(5000)
    expect(timer.currentTime.value).toBe(2998)
  })

  it('resetTimer restores currentTime to 3000 while keeping timer running', () => {
    timer.startTimer()
    vi.advanceTimersByTime(10000)
    expect(timer.currentTime.value).toBe(2990)
    timer.resetTimer()
    expect(timer.currentTime.value).toBe(3000)
    expect(timer.interval.value).not.toBeNull()
    vi.advanceTimersByTime(5000)
    expect(timer.currentTime.value).toBe(2995)
  })

  it('auto-stops and sets interval to null when currentTime reaches 0', () => {
    timer.startTimer()
    vi.advanceTimersByTime(3000 * 1000)
    expect(timer.currentTime.value).toBe(0)
    expect(timer.interval.value).toBeNull()
  })

  it('plays the alarm and flags isAlarming when currentTime reaches 0', () => {
    expect(timer.isAlarming.value).toBe(false)
    timer.startTimer()
    vi.advanceTimersByTime(3000 * 1000)
    expect(timer.isAlarming.value).toBe(true)
    expect(soundMock.playAlarm).toHaveBeenCalledTimes(1)
  })

  it('does not replay the alarm while currentTime stays at or below 0', () => {
    timer.startTimer()
    vi.advanceTimersByTime(3000 * 1000)
    expect(soundMock.playAlarm).toHaveBeenCalledTimes(1)
    timer.currentTime.value -= 30
    expect(soundMock.playAlarm).toHaveBeenCalledTimes(1)
  })

  it('startTimer dismisses an active alarm', () => {
    timer.startTimer()
    vi.advanceTimersByTime(3000 * 1000)
    expect(timer.isAlarming.value).toBe(true)

    timer.startTimer()
    expect(timer.isAlarming.value).toBe(false)
  })

  it('resetTimer dismisses an active alarm', () => {
    timer.startTimer()
    vi.advanceTimersByTime(3000 * 1000)
    expect(timer.isAlarming.value).toBe(true)

    timer.resetTimer()
    expect(timer.isAlarming.value).toBe(false)
  })

  it('setting currentTime back above 0 dismisses an active alarm', () => {
    timer.startTimer()
    vi.advanceTimersByTime(3000 * 1000)
    expect(timer.isAlarming.value).toBe(true)

    timer.currentTime.value += 30
    expect(timer.isAlarming.value).toBe(false)
  })

  it('minutes and seconds are correctly zero-padded strings', () => {
    timer.currentTime.value = 65  // 1 min 5 sec
    expect(timer.minutes.value).toBe('01')
    expect(timer.seconds.value).toBe('05')
  })

  it('adding time to currentTime updates minutes and seconds', () => {
    timer.currentTime.value += 30
    expect(timer.currentTime.value).toBe(3030)
    expect(timer.minutes.value).toBe('50')
    expect(timer.seconds.value).toBe('30')
  })

  it('subtracting time from currentTime updates minutes and seconds', () => {
    timer.currentTime.value -= 60
    expect(timer.currentTime.value).toBe(2940)
    expect(timer.minutes.value).toBe('49')
    expect(timer.seconds.value).toBe('00')
  })

  it('name defaults to an empty string and can be updated', () => {
    expect(timer.name.value).toBe('')
    timer.name.value = 'Pomodoro'
    expect(timer.name.value).toBe('Pomodoro')
  })

  it('resetTimer restores the per-timer duration when one is set', () => {
    const { timers } = useTimerList()
    timers.value[0].duration = 80 * 60
    timer.currentTime.value = 12
    timer.resetTimer()
    expect(timer.currentTime.value).toBe(4800)
    expect(timer.minutes.value).toBe('80')
  })
})

describe('useTimer pelo horário de término', () => {
  let scope: ReturnType<typeof effectScope>
  let timer: ReturnType<typeof useTimer>

  beforeEach(() => {
    _resetForTesting()
    soundMock.playAlarm.mockClear()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-15T12:00:00Z'))
    scope = effectScope()
    scope.run(() => {
      timer = useTimer(0)
    })
  })

  afterEach(() => {
    scope.stop()
    vi.useRealTimers()
  })

  it('guarda o horário de término ao iniciar e limpa ao pausar', () => {
    timer.startTimer()
    expect(timer.endsAt.value).toBe(Date.now() + 3000 * 1000)
    timer.stopTimer()
    expect(timer.endsAt.value).toBeNull()
  })

  it('não atrasa quando o navegador segura o relógio da aba', () => {
    timer.startTimer()
    // Aba em segundo plano: 10 minutos passam sem nenhum disparo do intervalo.
    vi.setSystemTime(Date.now() + 10 * 60 * 1000)
    vi.advanceTimersByTime(250)
    expect(timer.currentTime.value).toBe(3000 - 600)
  })

  it('pausar e continuar mantém o que faltava', () => {
    timer.startTimer()
    vi.advanceTimersByTime(5000)
    timer.stopTimer()
    expect(timer.currentTime.value).toBe(2995)
    vi.advanceTimersByTime(60_000)
    expect(timer.currentTime.value).toBe(2995)
    timer.startTimer()
    expect(timer.endsAt.value).toBe(Date.now() + 2995 * 1000)
  })

  it('+30s com o timer correndo empurra o término', () => {
    timer.startTimer()
    const before = timer.endsAt.value!
    timer.currentTime.value += 30
    expect(timer.endsAt.value).toBe(before + 30_000)
    vi.advanceTimersByTime(1000)
    expect(timer.currentTime.value).toBe(3029)
  })

  it('reiniciar com o timer correndo continua correndo a partir da duração', () => {
    timer.startTimer()
    vi.advanceTimersByTime(10_000)
    timer.resetTimer()
    expect(timer.currentTime.value).toBe(3000)
    expect(timer.interval.value).not.toBeNull()
    expect(timer.endsAt.value).toBe(Date.now() + 3000 * 1000)
  })

  it('para sozinho em 00:00 mesmo sem nenhum timer na tela', () => {
    scope.stop()
    const { timers } = useTimerList()
    timers.value[0]!.currentTime = 2
    startEntry(timers.value[0]!)
    vi.advanceTimersByTime(3000)
    expect(timers.value[0]!.currentTime).toBe(0)
    expect(timers.value[0]!.interval).toBeNull()
    expect(timers.value[0]!.endsAt).toBeNull()
  })
})

describe('useTimer no modo crescente (sem limite)', () => {
  let scope: ReturnType<typeof effectScope>
  let timer: ReturnType<typeof useTimer>

  beforeEach(() => {
    _resetForTesting()
    soundMock.playAlarm.mockClear()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-15T12:00:00Z'))
    const { timers } = useTimerList()
    timers.value[0]!.countUp = true
    timers.value[0]!.currentTime = 0
    scope = effectScope()
    scope.run(() => {
      timer = useTimer(0)
    })
  })

  afterEach(() => {
    scope.stop()
    vi.useRealTimers()
  })

  it('começa de 00:00 e conta para cima, sem parar nem tocar alarme', () => {
    timer.startTimer()
    expect(timer.interval.value).not.toBeNull()
    expect(timer.endsAt.value).toBe(Date.now())
    vi.advanceTimersByTime(65_000)
    expect(timer.minutes.value).toBe('01')
    expect(timer.seconds.value).toBe('05')
    // Passa de qualquer duração: 3 horas depois continua correndo.
    vi.setSystemTime(Date.now() + 3 * 3600 * 1000)
    vi.advanceTimersByTime(250)
    expect(timer.currentTime.value).toBe(65 + 3 * 3600)
    expect(timer.interval.value).not.toBeNull()
    expect(soundMock.playAlarm).not.toHaveBeenCalled()
  })

  it('pausar e continuar mantém o tempo que passou', () => {
    timer.startTimer()
    vi.advanceTimersByTime(10_000)
    timer.stopTimer()
    vi.advanceTimersByTime(60_000)
    expect(timer.currentTime.value).toBe(10)
    timer.startTimer()
    vi.advanceTimersByTime(5000)
    expect(timer.currentTime.value).toBe(15)
  })

  it('+1 min correndo soma ao tempo; reiniciar volta para 00:00', () => {
    timer.startTimer()
    vi.advanceTimersByTime(10_000)
    timer.currentTime.value += 60
    vi.advanceTimersByTime(1000)
    expect(timer.currentTime.value).toBe(71)
    timer.resetTimer()
    expect(timer.currentTime.value).toBe(0)
    vi.advanceTimersByTime(2000)
    expect(timer.currentTime.value).toBe(2)
  })
})
