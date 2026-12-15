<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificacaoStore } from '@/stores/notificacao'
import api, { mensagemDeErro } from '@/services/api'
import { formatarKg } from '@/utils/formatos'

const auth = useAuthStore()
const notificacao = useNotificacaoStore()

const colmeias = ref([])
const apiarios = ref([])
const carregando = ref(false)

const colmeiasSemRainha = computed(() => colmeias.value.filter((c) => !c.rainha_presente))

const maioresProdutoras = computed(() =>
  [...colmeias.value]
    .filter((c) => c.producao_kg > 0)
    .sort((a, b) => b.producao_kg - a.producao_kg)
    .slice(0, 5)
)

const resumo = computed(() => [
  { titulo: 'Colmeias', valor: colmeias.value.length, icone: 'mdi-beehive-outline', cor: 'primary', rota: { name: 'colmeias' } },
  { titulo: 'Apiários', valor: apiarios.value.length, icone: 'mdi-map-marker', cor: 'secondary', rota: { name: 'apiarios' } },
  {
    titulo: 'Mel na última safra',
    valor: formatarKg(colmeias.value.reduce((total, c) => total + c.producao_kg, 0)),
    icone: 'mdi-water',
    cor: 'accent',
    rota: { name: 'colmeias' },
  },
  {
    titulo: 'Colmeias sem rainha',
    valor: colmeiasSemRainha.value.length,
    icone: 'mdi-alert',
    cor: colmeiasSemRainha.value.length > 0 ? 'warning' : 'success',
    rota: { name: 'colmeias' },
  },
])

async function carregar() {
  carregando.value = true
  try {
    const [respostaColmeias, respostaApiarios] = await Promise.all([api.get('/colmeias'), api.get('/apiarios')])
    colmeias.value = respostaColmeias.data
    apiarios.value = respostaApiarios.data
  } catch (erro) {
    if (!erro.sessaoEncerrada) notificacao.erro(mensagemDeErro(erro, 'Erro ao carregar o resumo.'))
  } finally {
    carregando.value = false
  }
}

onMounted(carregar)
</script>

<template>
  <v-container>
    <h1 class="text-h5 mb-1">Olá, {{ auth.nomeUsuario }}!</h1>
    <p class="text-medium-emphasis mb-4">Acompanhe a situação das suas colmeias e apiários.</p>

    <v-progress-linear v-if="carregando" indeterminate color="primary" class="mb-4" />

    <v-row>
      <v-col v-for="item in resumo" :key="item.titulo" cols="12" sm="6" md="3">
        <v-card :to="item.rota" hover>
          <v-card-text class="d-flex align-center ga-4">
            <v-avatar :color="item.cor" size="52">
              <v-icon :icon="item.icone" />
            </v-avatar>
            <div>
              <div class="text-h5 font-weight-bold">{{ item.valor }}</div>
              <div class="text-body-2 text-medium-emphasis">{{ item.titulo }}</div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-2">
      <v-col cols="12" md="6">
        <v-card height="100%">
          <v-card-title class="d-flex align-center ga-2">
            <v-icon icon="mdi-trophy" color="accent" />
            Maiores produtoras
          </v-card-title>
          <v-divider />

          <v-list v-if="maioresProdutoras.length > 0" lines="two">
            <v-list-item
              v-for="colmeia in maioresProdutoras"
              :key="colmeia.id"
              :title="colmeia.identificacao"
              :subtitle="`${colmeia.especie} · ${colmeia.apiario_nome}`"
              prepend-icon="mdi-beehive-outline"
            >
              <template #append>
                <v-chip size="small" color="primary" variant="tonal">{{ formatarKg(colmeia.producao_kg) }}</v-chip>
              </template>
            </v-list-item>
          </v-list>

          <v-card-text v-else-if="!carregando" class="text-medium-emphasis">
            Nenhuma colheita registrada ainda.
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="6">
        <v-card height="100%">
          <v-card-title class="d-flex align-center ga-2">
            <v-icon icon="mdi-alert" color="warning" />
            Precisam de atenção (sem rainha)
          </v-card-title>
          <v-divider />

          <v-list v-if="colmeiasSemRainha.length > 0" lines="two">
            <v-list-item
              v-for="colmeia in colmeiasSemRainha"
              :key="colmeia.id"
              :title="colmeia.identificacao"
              :subtitle="colmeia.observacoes || colmeia.apiario_nome"
              prepend-icon="mdi-crown-outline"
            />
          </v-list>

          <v-card-text v-else-if="!carregando" class="text-medium-emphasis">
            Todas as colmeias estão com rainha.
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <div class="text-right mt-4">
      <v-btn color="primary" variant="text" :to="{ name: 'colmeias' }" append-icon="mdi-arrow-right">
        Gerenciar colmeias
      </v-btn>
    </div>
  </v-container>
</template>
