<script setup>
// Menu lateral reutilizável (v-navigation-drawer)
import { computed } from 'vue'
import { useDisplay } from 'vuetify'
import { useAuthStore } from '@/stores/auth'

const props = defineProps({
  modelValue: { type: Boolean, default: true },
})
const emit = defineEmits(['update:modelValue'])

const auth = useAuthStore()
const { mobile } = useDisplay()

const aberto = computed({
  get: () => props.modelValue,
  set: (valor) => emit('update:modelValue', valor),
})

const itens = [
  { titulo: 'Início', icone: 'mdi-home', rota: { name: 'home' } },
  { titulo: 'Colmeias', icone: 'mdi-beehive-outline', rota: { name: 'colmeias' } },
  { titulo: 'Apiários', icone: 'mdi-map-marker', rota: { name: 'apiarios' } },
]
</script>

<template>
  <v-navigation-drawer v-model="aberto" :temporary="mobile">
    <v-list-item
      class="py-4"
      prepend-icon="mdi-bee"
      title="Gestão de Apiários"
      :subtitle="auth.usuario?.email"
    />
    <v-divider />
    <v-list nav density="comfortable">
      <v-list-item
        v-for="item in itens"
        :key="item.titulo"
        :to="item.rota"
        :prepend-icon="item.icone"
        :title="item.titulo"
        color="primary"
        exact
      />
    </v-list>
  </v-navigation-drawer>
</template>
