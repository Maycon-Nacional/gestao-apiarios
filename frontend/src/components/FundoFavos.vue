<script setup>
// Fundo decorativo com padrão de favos (SVG <pattern>). Ocupa todo o elemento pai.
import { useId } from 'vue'

defineProps({
  cor: { type: String, default: '#B26A00' },
  opacidade: { type: Number, default: 0.12 },
  escala: { type: Number, default: 1 },
})

const id = useId()
</script>

<template>
  <svg class="fundo-favos" width="100%" height="100%" aria-hidden="true">
    <defs>
      <pattern :id="id" width="55.43" height="96" patternUnits="userSpaceOnUse" :patternTransform="`scale(${escala})`">
        <path
          d="M27.71 0 L55.43 16 V48 L27.71 64 L0 48 V16 Z M27.71 64 V96"
          fill="none"
          :stroke="cor"
          :stroke-opacity="opacidade"
          stroke-width="1.5"
        />
      </pattern>
    </defs>
    <rect width="100%" height="100%" :fill="`url(#${id})`" />
  </svg>
</template>

<style scoped>
.fundo-favos {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
</style>
