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

      <v-app-bar color="primary" density="comfortable">
        <v-app-bar-nav-icon aria-label="Abrir menu" @click="menuAberto = !menuAberto" />
        <v-app-bar-title>{{ route.meta.titulo || 'Gestão de Apiários' }}</v-app-bar-title>

        <template #append>
          <div class="d-flex align-center ga-2 pr-2">
            <v-icon icon="mdi-account-circle" />
            <span class="d-none d-sm-inline text-body-2">{{ auth.nomeUsuario }}</span>
            <v-btn variant="outlined" size="small" prepend-icon="mdi-logout" @click="sair">Sair</v-btn>
          </div>
        </template>
      </v-app-bar>
    </template>

    <v-main>
      <router-view />
    </v-main>

    <v-snackbar v-model="notificacao.visivel" :color="notificacao.cor" :timeout="4000" location="top right">
      {{ notificacao.mensagem }}
      <template #actions>
        <v-btn variant="text" icon="mdi-close" aria-label="Fechar" @click="notificacao.visivel = false" />
      </template>
    </v-snackbar>
  </v-app>
</template>
