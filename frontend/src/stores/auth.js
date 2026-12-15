import { defineStore } from 'pinia'
import api from '@/services/api'

const CHAVE_TOKEN = 'gestao-apiarios:token'
const CHAVE_USUARIO = 'gestao-apiarios:usuario'

// Lê a data de expiração (exp) do JWT sem validar a assinatura (isso é papel da API)
function tokenExpirado(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64))
    return !payload.exp || payload.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    usuario: null,
    token: null,
    inicializado: false,
  }),

  getters: {
    autenticado: (state) => Boolean(state.token),
    nomeUsuario: (state) => state.usuario?.nome || '',
  },

  actions: {
    // Restaura a sessão do localStorage (mantém o login após F5)
    inicializar() {
      if (this.inicializado) return
      this.inicializado = true

      const token = localStorage.getItem(CHAVE_TOKEN)
      const usuario = localStorage.getItem(CHAVE_USUARIO)
      if (!token || !usuario || tokenExpirado(token)) {
        this.logout()
        return
      }

      try {
        this.usuario = JSON.parse(usuario)
        this.token = token
      } catch {
        this.logout()
      }
    },

    // Usado pelo guard: confirma que ainda há token e que ele não expirou
    sessaoValida() {
      this.inicializar()
      if (this.token && tokenExpirado(this.token)) {
        this.logout()
      }
      return this.autenticado
    },

    async login(email, senha) {
      const { data } = await api.post('/login', { email, senha })
      this.token = data.token
      this.usuario = data.usuario
      localStorage.setItem(CHAVE_TOKEN, data.token)
      localStorage.setItem(CHAVE_USUARIO, JSON.stringify(data.usuario))
    },

    async cadastrar(nome, email, senha) {
      await api.post('/usuarios', { nome, email, senha })
    },

    logout() {
      this.token = null
      this.usuario = null
      localStorage.removeItem(CHAVE_TOKEN)
      localStorage.removeItem(CHAVE_USUARIO)
    },
  },
})
