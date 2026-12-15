import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import vuetify from './plugins/vuetify'
import './styles/app.css'
import { configurarInterceptors } from './services/api'
import { useAuthStore } from './stores/auth'
import { useNotificacaoStore } from './stores/notificacao'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)

// Restaura a sessão salva (F5) antes de o guard do router decidir
const auth = useAuthStore()
auth.inicializar()

// Envia o token em toda requisição e trata 401/403
configurarInterceptors({
  obterToken: () => auth.token,
  aoPerderSessao: () => {
    if (!auth.token) return
    auth.logout()
    useNotificacaoStore().erro('Sua sessão expirou. Faça login novamente.')
    router.push({ name: 'login' })
  },
})

app.use(router)
app.use(vuetify)
app.mount('#app')
