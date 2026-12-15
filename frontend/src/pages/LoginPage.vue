<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificacaoStore } from '@/stores/notificacao'
import { mensagemDeErro } from '@/services/api'
import LogoApp from '@/components/LogoApp.vue'
import FundoFavos from '@/components/FundoFavos.vue'
import IlustracaoColmeia from '@/components/IlustracaoColmeia.vue'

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

const destaques = [
  { icone: 'mdi-beehive-outline', texto: 'Cada colmeia com espécie, safra e situação da rainha' },
  { icone: 'mdi-map-marker-radius-outline', texto: 'Apiários com endereço preenchido pelo CEP' },
  { icone: 'mdi-chart-box-outline', texto: 'Resumo de produção e alertas em um só lugar' },
]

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
  <div class="login">
    <!-- Painel de apresentação (telas médias e grandes) -->
    <section class="login__painel">
      <FundoFavos cor="#FFC107" :opacidade="0.1" :escala="1.2" />

      <div class="login__marca anima-subir">
        <LogoApp :tamanho="44" />
        <span>Gestão de Apiários</span>
      </div>

      <div class="login__ilustracao anima-subir" style="--i: 1">
        <IlustracaoColmeia />
      </div>

      <div class="login__chamada anima-subir" style="--i: 2">
        <h2>Suas colmeias, organizadas como um favo.</h2>
        <ul>
          <li v-for="item in destaques" :key="item.texto">
            <v-icon :icon="item.icone" size="20" />
            {{ item.texto }}
          </li>
        </ul>
      </div>
    </section>

    <!-- Formulário -->
    <section class="login__area-form">
      <FundoFavos cor="#B26A00" :opacidade="0.07" />

      <div class="login__cartao anima-subir" style="--i: 1">
        <div class="login__marca-celular">
          <LogoApp :tamanho="52" />
          <span>Gestão de Apiários</span>
        </div>

        <h1 class="titulo-forte">{{ modoCadastro ? 'Crie sua conta' : 'Bem-vindo de volta' }}</h1>
        <p class="text-medium-emphasis mb-6">
          {{ modoCadastro ? 'Leva menos de um minuto.' : 'Entre para acompanhar seus apiários.' }}
        </p>

        <v-alert v-if="erro" type="error" variant="tonal" density="compact" class="mb-4" closable @click:close="erro = ''">
          {{ erro }}
        </v-alert>

        <v-form ref="formRef" :disabled="carregando" @submit.prevent="enviar">
          <v-expand-transition>
            <div v-if="modoCadastro">
              <v-text-field
                v-model="nome"
                label="Nome"
                :rules="regras.nome"
                prepend-inner-icon="mdi-account-outline"
                autocomplete="name"
                class="mb-1"
              />
            </div>
          </v-expand-transition>

          <v-text-field
            v-model="email"
            label="E-mail"
            type="email"
            :rules="regras.email"
            prepend-inner-icon="mdi-email-outline"
            autocomplete="email"
            class="mb-1"
          />
          <v-text-field
            v-model="senha"
            label="Senha"
            :type="mostrarSenha ? 'text' : 'password'"
            :rules="regras.senha"
            prepend-inner-icon="mdi-lock-outline"
            :append-inner-icon="mostrarSenha ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
            :autocomplete="modoCadastro ? 'new-password' : 'current-password'"
            @click:append-inner="mostrarSenha = !mostrarSenha"
          />

          <v-btn type="submit" color="primary" size="x-large" block :loading="carregando" class="login__botao mt-2">
            {{ modoCadastro ? 'Criar conta e entrar' : 'Entrar' }}
          </v-btn>
        </v-form>

        <div class="text-center mt-5 text-body-2">
          <span class="text-medium-emphasis">{{ modoCadastro ? 'Já tem uma conta?' : 'Ainda não tem conta?' }}</span>
          <v-btn variant="text" color="primary" size="small" class="font-weight-bold" :disabled="carregando" @click="alternarModo">
            {{ modoCadastro ? 'Fazer login' : 'Criar uma conta' }}
          </v-btn>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.login {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr;
}

/* ---- painel de apresentação ---- */
.login__painel {
  display: none;
  position: relative;
  overflow: hidden;
  padding: 40px 48px;
  color: #fff;
  background: radial-gradient(120% 90% at 20% 10%, #5d4037 0%, #3b2a20 45%, #24170f 100%);
  flex-direction: column;
  justify-content: space-between;
  gap: 24px;
}
.login__marca {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 800;
  font-size: 1.15rem;
  letter-spacing: -0.01em;
}
.login__ilustracao {
  position: relative;
  width: min(400px, 78%);
  margin: 0 auto;
}
.login__chamada {
  position: relative;
}
.login__chamada h2 {
  font-size: clamp(1.6rem, 2.4vw, 2.2rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
  max-width: 16ch;
  margin-bottom: 18px;
}
.login__chamada ul {
  list-style: none;
  padding: 0;
  display: grid;
  gap: 10px;
  color: rgba(255, 255, 255, 0.82);
  font-size: 0.95rem;
}
.login__chamada li {
  display: flex;
  align-items: center;
  gap: 10px;
}
.login__chamada li .v-icon {
  color: #ffc107;
}

/* ---- formulário ---- */
.login__area-form {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 20px;
  background: linear-gradient(160deg, #fffdf6 0%, #fff3d6 100%);
}
.login__cartao {
  position: relative;
  width: 100%;
  max-width: 420px;
  padding: 36px 32px;
  background: #fff;
  border-radius: 24px;
  border: 1px solid rgba(178, 106, 0, 0.14);
  box-shadow: 0 30px 60px -30px rgba(120, 72, 0, 0.45);
}
.login__cartao h1 {
  font-size: 1.7rem;
  margin-bottom: 4px;
  color: #3b2a20;
}
.login__marca-celular {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  font-weight: 800;
  color: #3b2a20;
}
.login__botao {
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: none;
  box-shadow: 0 12px 24px -12px rgba(178, 106, 0, 0.9) !important;
}

@media (min-width: 960px) {
  .login {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  }
  .login__painel {
    display: flex;
  }
  .login__marca-celular {
    display: none;
  }
}
</style>
