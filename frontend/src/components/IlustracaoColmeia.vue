<script setup>
// Ilustração animada: um favo de mel com abelhas voando ao redor (SVG + SMIL/CSS)
import { computed, useId } from 'vue'

const id = useId()

const R = 40 // raio de cada célula
const L = Math.sqrt(3) * R // largura de cada célula

// Células do favo em coordenadas axiais (q, r)
const celulas = [
  { q: 0, r: -2, tipo: 'cera' },
  { q: 1, r: -2, tipo: 'mel' },
  { q: -1, r: -1, tipo: 'mel' },
  { q: 0, r: -1, tipo: 'vazio' },
  { q: 1, r: -1, tipo: 'cera' },
  { q: -2, r: 0, tipo: 'vazio' },
  { q: -1, r: 0, tipo: 'cera' },
  { q: 0, r: 0, tipo: 'mel' },
  { q: 1, r: 0, tipo: 'mel' },
  { q: -2, r: 1, tipo: 'mel' },
  { q: -1, r: 1, tipo: 'mel' },
  { q: 0, r: 1, tipo: 'cera' },
  { q: 1, r: 1, tipo: 'vazio' },
  { q: -2, r: 2, tipo: 'cera' },
  { q: -1, r: 2, tipo: 'mel' },
]

function pontos(cx, cy, raio) {
  const meia = (Math.sqrt(3) * raio) / 2
  return [
    [cx, cy - raio],
    [cx + meia, cy - raio / 2],
    [cx + meia, cy + raio / 2],
    [cx, cy + raio],
    [cx - meia, cy + raio / 2],
    [cx - meia, cy - raio / 2],
  ]
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ')
}

const favos = computed(() =>
  celulas.map((c, i) => {
    const cx = L * (c.q + c.r / 2)
    const cy = 1.5 * R * c.r
    return { ...c, pontos: pontos(cx, cy, R - 5), atraso: `${(i % 5) * 0.45}s`, chave: `${c.q}:${c.r}` }
  })
)

// Trajetórias das abelhas (percorridas com <animateMotion>)
const abelhas = [
  { caminho: 'M-150,-40 C-80,-150 90,-150 150,-50 C200,40 80,130 -20,120 C-130,110 -200,30 -150,-40 Z', duracao: '13s', escala: 1 },
  { caminho: 'M120,90 C40,160 -120,150 -160,60 C-190,-20 -90,-110 10,-90 C110,-70 190,20 120,90 Z', duracao: '17s', escala: 0.75 },
  { caminho: 'M-40,-130 C40,-170 150,-110 130,-20 C115,50 10,40 -30,-10 C-70,-60 -100,-100 -40,-130 Z', duracao: '10s', escala: 0.6 },
]
</script>

<template>
  <svg class="ilustracao" viewBox="-210 -180 420 360" aria-hidden="true">
    <defs>
      <linearGradient :id="`${id}-mel`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#FFD54F" />
        <stop offset="1" stop-color="#F59E0B" />
      </linearGradient>
      <linearGradient :id="`${id}-cera`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#FFE9A8" />
        <stop offset="1" stop-color="#FFD873" />
      </linearGradient>
      <radialGradient :id="`${id}-brilho`">
        <stop offset="0" stop-color="#FFC107" stop-opacity="0.45" />
        <stop offset="1" stop-color="#FFC107" stop-opacity="0" />
      </radialGradient>
      <clipPath :id="`${id}-corpo`">
        <ellipse cx="0" cy="2" rx="11" ry="7.5" />
      </clipPath>
    </defs>

    <circle r="175" :fill="`url(#${id}-brilho)`" />

    <!-- favo -->
    <g>
      <polygon
        v-for="favo in favos"
        :key="favo.chave"
        class="favo"
        :class="`favo--${favo.tipo}`"
        :points="favo.pontos"
        :fill="favo.tipo === 'vazio' ? 'none' : `url(#${id}-${favo.tipo})`"
        :style="{ animationDelay: favo.atraso }"
      />
    </g>

    <!-- gota de mel escorrendo -->
    <g class="gota">
      <path d="M-34.6 152 C-34.6 152 -41 162 -41 167 A6.4 6.4 0 0 0 -28.2 167 C-28.2 162 -34.6 152 -34.6 152 Z" :fill="`url(#${id}-mel)`" />
    </g>

    <!-- abelhas -->
    <g v-for="(abelha, i) in abelhas" :key="i" class="abelha-voando">
      <animateMotion :path="abelha.caminho" :dur="abelha.duracao" repeatCount="indefinite" rotate="auto" />
      <g :transform="`scale(${abelha.escala})`">
        <ellipse cx="-3" cy="-8" rx="7" ry="5" fill="#fff" fill-opacity="0.85" stroke="#5D4037" stroke-width="0.6" transform="rotate(-18 -3 -4)">
          <animate attributeName="ry" values="5;1.6;5" dur="0.16s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="4" cy="-8" rx="6" ry="4.5" fill="#fff" fill-opacity="0.7" stroke="#5D4037" stroke-width="0.6" transform="rotate(14 4 -4)">
          <animate attributeName="ry" values="4.5;1.4;4.5" dur="0.16s" begin="0.05s" repeatCount="indefinite" />
        </ellipse>
        <path d="M-10.5 2 L-16 2.4 L-10.5 4 Z" fill="#3B2A20" />
        <ellipse cx="0" cy="2" rx="11" ry="7.5" fill="#FFC107" />
        <g :clip-path="`url(#${id}-corpo)`" fill="#3B2A20">
          <rect x="-6" y="-8" width="3.4" height="20" />
          <rect x="0" y="-8" width="3.4" height="20" />
        </g>
        <ellipse cx="0" cy="2" rx="11" ry="7.5" fill="none" stroke="#3B2A20" stroke-width="1.1" />
        <circle cx="11.5" cy="1.5" r="4.6" fill="#3B2A20" />
        <circle cx="13" cy="0.4" r="1.2" fill="#fff" />
        <path d="M12.5 -2.6 q1.5 -5 5 -5.2 M10.5 -2.9 q0 -5 3 -6.4" fill="none" stroke="#3B2A20" stroke-width="0.9" stroke-linecap="round" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.ilustracao {
  width: 100%;
  height: auto;
  overflow: visible;
}

.favo {
  stroke-linejoin: round;
  stroke-width: 5;
  transform-box: fill-box;
  transform-origin: center;
  animation: respirar 4.5s ease-in-out infinite;
}
.favo--mel {
  stroke: #e08a00;
}
.favo--cera {
  stroke: #f0b941;
}
.favo--vazio {
  stroke: #f0b941;
  stroke-dasharray: 6 7;
  stroke-opacity: 0.8;
}

@keyframes respirar {
  0%,
  100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(0.93);
    opacity: 0.82;
  }
}

.gota {
  animation: pingar 3.2s ease-in infinite;
}
@keyframes pingar {
  0% {
    transform: translateY(-14px) scale(0.4);
    opacity: 0;
  }
  25% {
    transform: translateY(0) scale(1);
    opacity: 1;
  }
  70% {
    transform: translateY(0) scale(1);
    opacity: 1;
  }
  100% {
    transform: translateY(46px) scale(0.9);
    opacity: 0;
  }
}
.gota path {
  transform-box: fill-box;
  transform-origin: top center;
}
</style>
