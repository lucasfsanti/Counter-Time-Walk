<template>
  <div class="tw-timers" :class="{ 'tw-timers--solo': timers.length === 1, 'tw-timers--many': timers.length >= 3 }">
    <Timer v-for="timer in timers" :key="timer.timerId" :timer-id="timer.timerId" :palette="timer.palette" />
  </div>
</template>

<script setup lang="ts">
const { timers } = useTimerList()
</script>

<style scoped>
.tw-timers { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-start; gap: 40px; padding: 40px 32px; }
/* Um timer só: o relógio ocupa a tela (telão de 1366×768 sem rolar). */
.tw-timers--solo :deep(.timer-display) { font-size: min(26vw, 40vh); }
.tw-timers--solo :deep(.timer-card) { min-width: min(100%, 720px); }
/* Três ou mais: cabem três por linha numa tela de 1366 px. */
.tw-timers--many { gap: 28px; }
.tw-timers--many :deep(.timer-display) { font-size: clamp(5rem, 10vw, 16rem); }
@media (max-width: 720px) {
  .tw-timers { gap: 24px; padding: 24px 16px; }
  .tw-timers > :deep(.timer-card) { width: 100%; }
  .tw-timers :deep(.timer-display) { font-size: min(32vw, 40vh); }
}
</style>
