<script setup>
// Cabeçalho padrão das páginas: ícone em favo, título, subtítulo e ações (slot)
defineProps({
  titulo: { type: String, required: true },
  subtitulo: { type: String, default: '' },
  icone: { type: String, default: 'mdi-hexagon-outline' },
})
</script>

<template>
  <header class="cabecalho anima-subir">
    <div class="cabecalho__icone" aria-hidden="true">
      <svg viewBox="0 0 64 64" width="56" height="56">
        <polygon points="32,4 56.2,18 56.2,46 32,60 7.8,46 7.8,18" fill="#FFE9A8" stroke="#F0B941" stroke-width="2.5" stroke-linejoin="round" />
      </svg>
      <v-icon :icon="icone" color="primary" size="26" />
    </div>

    <div class="cabecalho__texto">
      <h1 class="text-h5 titulo-forte">{{ titulo }}</h1>
      <p v-if="subtitulo" class="text-medium-emphasis mb-0">{{ subtitulo }}</p>
    </div>

    <div class="cabecalho__acoes">
      <slot name="acoes" />
    </div>
  </header>
</template>

<style scoped>
.cabecalho {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  margin-bottom: 20px;
}
.cabecalho__icone {
  position: relative;
  width: 56px;
  height: 56px;
  flex: none;
}
.cabecalho__icone .v-icon {
  position: absolute;
  inset: 0;
  margin: auto;
}
.cabecalho__texto {
  flex: 1 1 220px;
  min-width: 0;
}
.cabecalho__acoes {
  display: flex;
  gap: 8px;
}
</style>
