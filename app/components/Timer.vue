<template>
    <UCard
      variant="outline"
      :style="paletteStyle"
      :class="['timer-card relative', { 'timer-card--active': isActive, 'timer-card--alarming': isAlarming }]"
      @mouseenter="setActiveTimer(props.timerId)"
    >
      <div v-if="showName" class="timer-name-row">
        <input
          v-if="isEditingName"
          ref="nameInputRef"
          v-model="name"
          class="timer-name-input"
          :style="accentStyle"
          type="text"
          maxlength="24"
          placeholder="Nome do timer"
          aria-label="Nome do timer"
          @keydown.enter="stopEditingName()"
          @keydown.escape="stopEditingName()"
          @blur="stopEditingName()"
        />
        <button
          v-else
          type="button"
          class="timer-name-label"
          :style="accentStyle"
          aria-label="Editar nome do timer"
          @click="beginEditName()"
        >{{ displayName }}</button>
      </div>
      <h1 class="timer-display">{{minutes}}:{{seconds}}</h1>
      <div class="flex gap-2 flex-wrap justify-center">
        <UButton @click="startTimer()" icon="ic:round-play-arrow" size="xl" :disabled="interval != null" aria-label="Start timer" />
        <UButton @click="stopTimer()" icon="material-symbols:pause-rounded" size="xl" :disabled="interval === null" aria-label="Pause timer" />
        <UButton @click="resetTimer()" icon="ic:round-replay" size="xl" aria-label="Reset timer" />
        <UButton v-if="showDelete" @click="deleteTimer()" icon="ic:round-delete" size="xl" color="error" variant="outline" aria-label="Delete timer" />
      </div>
      <div class="timer-adjustments flex gap-2 mt-4 flex-wrap justify-center">
        <UButton @click="currentTime += 30" label="30 s" icon="ic:round-add" color="secondary" :style="accentStyle" />
        <UButton @click="currentTime += 60" label="1 min" icon="ic:round-add" color="secondary" :style="accentStyle" />
        <UButton @click="currentTime += 5 * 60" label="5 min" icon="ic:round-add" color="secondary" :style="accentStyle" />
      </div>
      <div class="timer-adjustments flex gap-2 mt-2 flex-wrap justify-center">
        <UButton @click="currentTime -= 30" label="30 s" icon="ic:round-minus" color="secondary" :style="accentStyle" />
        <UButton @click="currentTime -= 60" label="1 min" icon="ic:round-minus" color="secondary" :style="accentStyle" />
        <UButton @click="currentTime -= 5 * 60" label="5 min" icon="ic:round-minus" color="secondary" :style="accentStyle" />
      </div>
    </UCard>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  timerId: number
  palette?: { border: string; text: string; accent: string }
  showDelete?: boolean
}>(), {
  palette: () => getColorPalette(0),
  showDelete: true,
})

const { currentTime, minutes, seconds, interval, isAlarming, name, startTimer, stopTimer, resetTimer } = useTimer(props.timerId)

const { removeTimer, timers } = useTimerList()

const { activeTimerId, setActiveTimer } = useTimerSelection()
const isActive = computed(() => activeTimerId.value === props.timerId)

const { editingTimerId, startEditingName, stopEditingName } = useTimerNameEdit()
const isEditingName = computed(() => editingTimerId.value === props.timerId)

const position = computed(() => timers.value.findIndex(t => t.timerId === props.timerId) + 1)
const displayName = computed(() => name.value.trim() || String(position.value))
const showName = computed(() => timers.value.length > 1 || name.value.trim().length > 0)

const nameInputRef = ref<HTMLInputElement | null>(null)

watch(isEditingName, async (editing) => {
  if (!editing) return
  await nextTick()
  nameInputRef.value?.focus()
  nameInputRef.value?.select()
})

function beginEditName() {
  setActiveTimer(props.timerId)
  startEditingName(props.timerId)
}

const paletteStyle = computed(() => ({
  '--ui-border': props.palette.border,
  '--ui-text': props.palette.text,
  '--ui-glow': props.palette.accent,
}))

const accentStyle = computed(() => ({
  color: props.palette.accent,
}))

function deleteTimer() {
  removeTimer(props.timerId)
}
</script>

<style>
  /*
   * Bloco escuro da identidade da Counter Game House, com o relógio em Anton.
   * Estas regras também valem quando o Time Walk entra como layer no pareador,
   * que ajusta o timer nas próprias páginas (organizador e telão) por cima
   * destas classes.
   */
  .timer-card {
    background: var(--dark);
    color: var(--branco);
    border-color: #000;
    box-shadow: 0 7px 0 #000;
  }

  .timer-display {
    font-family: var(--f-display);
    font-size: clamp(5rem, 15vw, 22rem);
    font-weight: 400;
    line-height: 1;
    letter-spacing: .01em;
    font-variant-numeric: tabular-nums;
    /* No Anton só o "1" é mais estreito: a largura mínima de "00:00" evita que o bloco mude de tamanho a cada segundo. */
    min-width: 2.3em;
    text-align: center;
    color: var(--ui-text);
    margin: 4px 0 18px;
  }

  .timer-name-row {
    display: flex;
    justify-content: center;
  }

  .timer-name-label,
  .timer-name-input {
    font-family: var(--f-display);
    font-size: clamp(1.5rem, 3vw, 2.5rem);
    font-weight: 400;
    line-height: 1.1;
    letter-spacing: .05em;
    text-transform: uppercase;
    text-align: center;
    max-width: 100%;
  }

  .timer-name-label {
    background: none;
    border: none;
    padding: 0;
    cursor: text;
  }

  .timer-name-label:hover,
  .timer-name-label:focus-visible {
    opacity: 0.8;
  }

  .timer-name-input {
    background: none;
    border: none;
    border-bottom: 2px dashed currentColor;
    outline: none;
    width: 100%;
  }

  /* Botões de +/- tempo: pílulas discretas sobre o bloco escuro, na cor do timer. */
  .timer-card .timer-adjustments button {
    padding: 5px 12px;
    font-size: 11px;
    gap: 4px;
    background: rgba(255, 255, 255, .08);
    border: 2px solid rgba(255, 255, 255, .25);
    box-shadow: none;
    transform: none;
  }

  .timer-card .timer-adjustments button:hover {
    border-color: currentColor;
  }

  .timer-card.timer-card--active {
    box-shadow: 0 0 0 4px var(--ui-glow), 0 7px 0 #000;
    transition: box-shadow 0.15s ease-out;
  }

  .timer-card--alarming {
    animation: timer-alarm-pulse 1s ease-in-out infinite;
  }

  .timer-card--alarming .timer-display {
    animation: timer-alarm-flash 1s ease-in-out infinite;
  }

  @keyframes timer-alarm-pulse {
    0%, 100% {
      box-shadow: 0 0 0 4px var(--ui-error), 0 0 24px color-mix(in srgb, var(--ui-error) 60%, transparent);
    }
    50% {
      box-shadow: 0 0 0 8px var(--ui-error), 0 0 48px color-mix(in srgb, var(--ui-error) 80%, transparent);
    }
  }

  @keyframes timer-alarm-flash {
    0%, 100% {
      color: var(--ui-text);
    }
    50% {
      color: #FF6B5E;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .timer-card--alarming,
    .timer-card--alarming .timer-display {
      animation: none;
      box-shadow: 0 0 0 4px var(--ui-error), 0 0 24px color-mix(in srgb, var(--ui-error) 60%, transparent);
      color: #FF6B5E;
    }
  }
</style>
