<script setup>
// Logo da aplicação: favo hexagonal com uma gota de mel (SVG próprio)
import { useId } from 'vue'

defineProps({
  tamanho: { type: [Number, String], default: 40 },
})

const id = useId()
</script>

<template>
  <svg :width="tamanho" :height="tamanho" viewBox="0 0 64 64" role="img" aria-label="Gestão de Apiários">
    <defs>
      <linearGradient :id="`${id}-fundo`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#FFD54F" />
        <stop offset="1" stop-color="#F59E0B" />
      </linearGradient>
      <linearGradient :id="`${id}-gota`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#5D4037" />
        <stop offset="1" stop-color="#3B2A20" />
      </linearGradient>
    </defs>

    <polygon
      points="32,4 56.2,18 56.2,46 32,60 7.8,46 7.8,18"
      :fill="`url(#${id}-fundo)`"
      stroke="#B26A00"
      stroke-width="2.5"
      stroke-linejoin="round"
    />
    <!-- três favos internos -->
    <g fill="none" stroke="#fff" stroke-opacity="0.55" stroke-width="2" stroke-linejoin="round">
      <polygon points="32,13 39.8,17.5 39.8,26.5 32,31 24.2,26.5 24.2,17.5" />
      <polygon points="23.6,28 31.4,32.5 31.4,41.5 23.6,46 15.8,41.5 15.8,32.5" />
      <polygon points="40.4,28 48.2,32.5 48.2,41.5 40.4,46 32.6,41.5 32.6,32.5" />
    </g>
    <!-- gota de mel -->
    <path d="M32 22 C32 22 23.5 33 23.5 39.5 A8.5 8.5 0 0 0 40.5 39.5 C40.5 33 32 22 32 22 Z" :fill="`url(#${id}-gota)`" />
    <path d="M28 39 a4.5 4.5 0 0 0 3.2 4.6" fill="none" stroke="#FFD54F" stroke-width="1.8" stroke-linecap="round" />
  </svg>
</template>
