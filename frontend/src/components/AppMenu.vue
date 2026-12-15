<script setup>
// Menu lateral reutilizável (v-navigation-drawer)
import { computed } from 'vue'
import { useDisplay } from 'vuetify'
import { useAuthStore } from '@/stores/auth'
import LogoApp from '@/components/LogoApp.vue'
import FundoFavos from '@/components/FundoFavos.vue'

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
  { titulo: 'Início', icone: 'mdi-view-dashboard-outline', rota: { name: 'home' } },
  { titulo: 'Colmeias', icone: 'mdi-beehive-outline', rota: { name: 'colmeias' } },
  { titulo: 'Apiários', icone: 'mdi-map-marker-outline', rota: { name: 'apiarios' } },
]
</script>

<template>
  <v-navigation-drawer v-model="aberto" :temporary="mobile" theme="melEscuro" class="menu" width="264">
    <FundoFavos cor="#FFC107" :opacidade="0.07" />

    <div class="menu__marca">
      <LogoApp :tamanho="42" />
      <div>
        <div class="menu__nome">Gestão de Apiários</div>
        <div class="menu__sub">Controle de colmeias</div>
      </div>
    </div>

    <v-list nav density="comfortable" class="px-3">
      <v-list-subheader class="menu__secao">MENU</v-list-subheader>
      <v-list-item
        v-for="item in itens"
        :key="item.titulo"
        :to="item.rota"
        :prepend-icon="item.icone"
        :title="item.titulo"
        color="primary"
        rounded="lg"
        exact
      />
    </v-list>

    <template #append>
      <div class="menu__usuario">
        <v-icon icon="mdi-account-circle-outline" size="20" />
        <span class="text-truncate">{{ auth.usuario?.email }}</span>
      </div>
    </template>
  </v-navigation-drawer>
</template>

<style scoped>
.menu {
  border: none !important;
  background: linear-gradient(180deg, #3b2a20 0%, #2a1c14 100%) !important;
}
.menu__marca {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 22px 20px 18px;
}
.menu__nome {
  font-weight: 800;
  letter-spacing: -0.01em;
  color: #fff;
  line-height: 1.2;
}
.menu__sub {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.6);
}
.menu__secao {
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  opacity: 0.55;
}
.menu__usuario {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 20px;
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.7);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.menu :deep(.v-list-item--active) {
  font-weight: 700;
}
</style>
