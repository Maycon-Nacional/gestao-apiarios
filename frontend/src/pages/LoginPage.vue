<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificacaoStore } from '@/stores/notificacao'
import { mensagemDeErro } from '@/services/api'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const notificacao = useNotificacaoStore()

const modoCadastro = ref(false)
const formRef = ref(null)
const nome = ref('')
const email = ref('')
const senha = ref('')
const mostrarSenha = ref(false)
const carregando = ref(false)
const erro = ref('')

const regras = {
  nome: [(v) => (v || '').trim().length >= 3 || 'Informe seu nome (mínimo de 3 caracteres).'],
  email: [
    (v) => Boolean(v) || 'Informe o e-mail.',
    (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || '') || 'E-mail inválido.',
  ],
  senha: [
    (v) => Boolean(v) || 'Informe a senha.',
    (v) => (v || '').length >= 6 || 'A senha deve ter pelo menos 6 caracteres.',
  ],
}

function alternarModo() {
  modoCadastro.value = !modoCadastro.value
  erro.value = ''
  formRef.value?.resetValidation()
}

async function enviar() {
  erro.value = ''
  const { valid } = await formRef.value.validate()
  if (!valid) return

  carregando.value = true
  try {
    if (modoCadastro.value) {
      await auth.cadastrar(nome.value.trim(), email.value.trim(), senha.value)
      notificacao.sucesso('Conta criada com sucesso!')
    }

    await auth.login(email.value.trim(), senha.value)
    notificacao.sucesso(`Bem-vindo(a), ${auth.nomeUsuario}!`)

    const destino = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    router.push(destino)
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível entrar. Tente novamente.')
  } finally {
    carregando.value = false
  }
}
</script>

<template>
  <v-container class="fill-height tela-login" fluid>
    <v-row justify="center" align="center">
      <v-col cols="12" sm="8" md="5" lg="4">
        <v-card elevation="6" rounded="lg">
          <div class="bg-primary text-center pa-6">
            <v-icon icon="mdi-bee" size="48" />
            <h1 class="text-h5 mt-2">Gestão de Apiários</h1>
            <p class="text-body-2 mb-0">{{ modoCadastro ? 'Crie sua conta' : 'Entre para continuar' }}</p>
          </div>

          <v-card-text class="pa-6">
            <v-alert v-if="erro" type="error" variant="tonal" density="compact" class="mb-4" closable @click:close="erro = ''">
              {{ erro }}
            </v-alert>

            <v-form ref="formRef" :disabled="carregando" @submit.prevent="enviar">
              <v-text-field
                v-if="modoCadastro"
                v-model="nome"
                label="Nome"
                :rules="regras.nome"
                prepend-inner-icon="mdi-account"
                autocomplete="name"
              />
              <v-text-field
                v-model="email"
                label="E-mail"
                type="email"
                :rules="regras.email"
                prepend-inner-icon="mdi-email"
                autocomplete="email"
              />
              <v-text-field
                v-model="senha"
                label="Senha"
                :type="mostrarSenha ? 'text' : 'password'"
                :rules="regras.senha"
                prepend-inner-icon="mdi-lock"
                :append-inner-icon="mostrarSenha ? 'mdi-eye-off' : 'mdi-eye'"
                :autocomplete="modoCadastro ? 'new-password' : 'current-password'"
                @click:append-inner="mostrarSenha = !mostrarSenha"
              />

              <v-btn type="submit" color="primary" size="large" block :loading="carregando" class="mt-2">
                {{ modoCadastro ? 'Criar conta e entrar' : 'Entrar' }}
              </v-btn>
            </v-form>

            <v-btn variant="text" block class="mt-3" :disabled="carregando" @click="alternarModo">
              {{ modoCadastro ? 'Já tenho conta' : 'Criar uma conta' }}
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
/* fundo em tons de mel */
.tela-login {
  background: linear-gradient(135deg, #fff3cd 0%, #ffd873 55%, #e6a100 100%);
}
</style>
