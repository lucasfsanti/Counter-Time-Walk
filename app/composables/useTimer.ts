import { computed, watch } from 'vue'
import { setRemaining, startEntry, stopEntry, useTimerList } from './useTimerList'
import { useSound } from './useSound'

const DEFAULT_DURATION = 50 * 60

export function useTimer(timerId: number) {
  const { timers } = useTimerList()
  const { playAlarm } = useSound()

  const entry = computed(() => timers.value.find(t => t.timerId === timerId)!)

  /** Segundos que faltam. Mudar com o timer correndo empurra o horário de término. */
  const currentTime = computed({
    get: () => entry.value.currentTime,
    set: (v: number) => {
      setRemaining(entry.value, Math.max(0, Math.round(v)))
      if (v > 0) entry.value.isAlarming = false
    },
  })

  const minutes = computed(() => {
    const min = Math.floor(entry.value.currentTime / 60)
    return min < 10 ? `0${min}` : `${min}`
  })

  const seconds = computed(() => {
    const sec = entry.value.currentTime % 60
    return sec < 10 ? `0${sec}` : `${sec}`
  })

  const interval = computed(() => entry.value.interval)
  const isAlarming = computed(() => entry.value.isAlarming)
  /** Horário de término (ms) enquanto corre; `null` parado. */
  const endsAt = computed(() => entry.value.endsAt)

  const name = computed({
    get: () => entry.value.name,
    set: (v: string) => {
      entry.value.name = v
    },
  })

  watch(() => entry.value?.currentTime, (value) => {
    // Modo crescente: não acaba nem toca alarme.
    if (value === undefined || value > 0 || entry.value.countUp) return
    stopTimer()
    if (!entry.value.isAlarming) {
      entry.value.isAlarming = true
      playAlarm()
    }
  }, { immediate: true, flush: 'sync' })

  /** Começa a contagem. Em 00:00 só silencia o alarme (no modo crescente, começa de 00:00). */
  function startTimer() {
    if (entry.value.interval !== null) return
    entry.value.isAlarming = false
    if (entry.value.currentTime > 0 || entry.value.countUp) startEntry(entry.value)
  }

  function stopTimer() {
    if (entry.value.interval !== null) stopEntry(entry.value)
  }

  function resetTimer() {
    setRemaining(entry.value, entry.value.countUp ? 0 : entry.value.duration ?? DEFAULT_DURATION)
    entry.value.isAlarming = false
  }

  return { currentTime, minutes, seconds, interval, endsAt, isAlarming, name, startTimer, stopTimer, resetTimer }
}
