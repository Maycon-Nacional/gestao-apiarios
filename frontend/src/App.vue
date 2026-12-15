<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
import { useAuthStore } from '@/stores/auth'
import { useNotificacaoStore } from '@/stores/notificacao'
import AppMenu from '@/components/AppMenu.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const notificacao = useNotificacaoStore()
const { mobile } = useDisplay()

const menuAberto = ref(!mobile.value)
// Ao mudar entre tela grande e pequena, o menu abre (desktop) ou recolhe (celular)
watch(mobile, (ehCelular) => {
  menuAberto.value = !ehCelular
})

const telaPrivada = computed(() => auth.autenticado && !route.meta.publica)

const iniciais = computed(() =>
  auth.nomeUsuario
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('')
)

function sair() {
  auth.logout()
  notificacao.sucesso('Você saiu da aplicação.')
  router.push({ name: 'login' })
}
</script>

<template>
  <v-app>
    <template v-if="telaPrivada">
      <AppMenu v-model="menuAberto" />

      <v-app-bar flat color="background" class="barra" density="comfortable">
        <v-app-bar-nav-icon aria-label="Abrir menu" color="secondary" @click="menuAberto = !menuAberto" />
        <v-app-bar-title class="titulo-forte text-secondary">{{ route.meta.titulo || 'Gestão de Apiários' }}</v-app-bar-title>

        <template #append>
          <div class="d-flex align-center ga-3 pr-3">
            <v-avatar color="primary" size="34">
              <span class="text-caption font-weight-bold">{{ iniciais }}</span>
            </v-avatar>
            <span class="d-none d-sm-inline text-body-2 font-weight-medium">{{ auth.nomeUsuario }}</span>
            <v-btn variant="tonal" color="secondary" size="small" prepend-icon="mdi-logout" @click="sair">Sair</v-btn>
          </div>
        </template>
      </v-app-bar>
    </template>

    <v-main>
      <router-view v-slot="{ Component }">
        <transition name="pagina" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </v-main>

    <v-snackbar v-model="notificacao.visivel" :color="notificacao.cor" :timeout="4000" location="bottom right" rounded="lg">
      <div class="d-flex align-center ga-2">
        <v-icon :icon="notificacao.cor === 'error' ? 'mdi-alert-circle' : 'mdi-check-circle'" />
        {{ notificacao.mensagem }}
      </div>
      <template #actions>
        <v-btn variant="text" icon="mdi-close" aria-label="Fechar" @click="notificacao.visivel = false" />
      </template>
    </v-snackbar>
  </v-app>
</template>

<style scoped>
.barra {
  border-bottom: 1px solid rgba(93, 64, 55, 0.12);
}
</style>
