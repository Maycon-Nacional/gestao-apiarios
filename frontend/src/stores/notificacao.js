import { defineStore } from 'pinia'

// Mensagens de sucesso/erro exibidas no v-snackbar global (App.vue)
export const useNotificacaoStore = defineStore('notificacao', {
  state: () => ({
    visivel: false,
    mensagem: '',
    cor: 'success',
  }),

  actions: {
    mostrar(mensagem, cor) {
      this.mensagem = mensagem
      this.cor = cor
      this.visivel = true
    },
    sucesso(mensagem) {
      this.mostrar(mensagem, 'success')
    },
    erro(mensagem) {
      this.mostrar(mensagem, 'error')
    },
  },
})
