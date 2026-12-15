<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificacaoStore } from '@/stores/notificacao'
import api, { mensagemDeErro } from '@/services/api'
import { formatarKg } from '@/utils/formatos'
import FundoFavos from '@/components/FundoFavos.vue'
import IlustracaoColmeia from '@/components/IlustracaoColmeia.vue'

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

const maiorProducao = computed(() => maioresProdutoras.value[0]?.producao_kg || 1)

// Ocupação de cada apiário: colmeias instaladas x capacidade
const ocupacao = computed(() =>
  apiarios.value.map((apiario) => {
    const instaladas = colmeias.value.filter((c) => c.apiario_id === apiario.id).length
    const percentual = Math.min(100, Math.round((instaladas / apiario.capacidade) * 100))
    return { ...apiario, instaladas, percentual }
  })
)

const resumo = computed(() => [
  { titulo: 'Colmeias', valor: colmeias.value.length, icone: 'mdi-beehive-outline', cor: '#B26A00', fundo: '#FFE9A8', rota: { name: 'colmeias' } },
  { titulo: 'Apiários', valor: apiarios.value.length, icone: 'mdi-map-marker-outline', cor: '#5D4037', fundo: '#EFE3DC', rota: { name: 'apiarios' } },
  {
    titulo: 'Mel na última safra',
    valor: formatarKg(colmeias.value.reduce((total, c) => total + c.producao_kg, 0)),
    icone: 'mdi-water-outline',
    cor: '#C77800',
    fundo: '#FFF0C2',
    rota: { name: 'colmeias' },
  },
  {
    titulo: 'Colmeias sem rainha',
    valor: colmeiasSemRainha.value.length,
    icone: colmeiasSemRainha.value.length > 0 ? 'mdi-alert-outline' : 'mdi-crown-outline',
    cor: colmeiasSemRainha.value.length > 0 ? '#EF6C00' : '#558B2F',
    fundo: colmeiasSemRainha.value.length > 0 ? '#FFE3CC' : '#E3F0D6',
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
  <v-container class="pagina">
    <!-- Faixa de boas-vindas -->
    <section class="faixa anima-subir">
      <FundoFavos cor="#FFC107" :opacidade="0.12" />
      <div class="faixa__texto">
        <span class="faixa__etiqueta">Painel do apicultor</span>
        <h1 class="titulo-forte">Olá, {{ auth.nomeUsuario }}!</h1>
        <p>Acompanhe a produção, a ocupação dos apiários e as colmeias que precisam de atenção.</p>
        <div class="d-flex flex-wrap ga-2 mt-4">
          <v-btn color="accent" :to="{ name: 'colmeias' }" prepend-icon="mdi-beehive-outline" class="font-weight-bold">
            Gerenciar colmeias
          </v-btn>
          <v-btn variant="outlined" color="white" :to="{ name: 'apiarios' }" prepend-icon="mdi-map-marker-outline">
            Ver apiários
          </v-btn>
        </div>
      </div>
      <div class="faixa__ilustracao">
        <IlustracaoColmeia />
      </div>
    </section>

    <v-progress-linear v-if="carregando" indeterminate color="primary" rounded class="my-3" />

    <!-- Indicadores -->
    <v-row class="mt-2">
      <v-col v-for="(item, i) in resumo" :key="item.titulo" cols="12" sm="6" lg="3">
        <v-card :to="item.rota" class="cartao cartao--interativo anima-subir" :style="{ '--i': i + 1 }" flat>
          <v-card-text class="d-flex align-center ga-4">
            <div class="indicador__icone" :style="{ background: item.fundo, color: item.cor }">
              <v-icon :icon="item.icone" size="26" />
            </div>
            <div>
              <div class="indicador__valor">{{ item.valor }}</div>
              <div class="text-body-2 text-medium-emphasis">{{ item.titulo }}</div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row>
      <!-- Maiores produtoras -->
      <v-col cols="12" md="6" lg="4">
        <v-card class="cartao anima-subir" style="--i: 5" height="100%" flat>
          <v-card-title class="bloco__titulo">
            <v-icon icon="mdi-trophy-outline" color="primary" />
            Maiores produtoras
          </v-card-title>

          <v-card-text v-if="maioresProdutoras.length > 0" class="d-grid ga-4">
            <div v-for="(colmeia, i) in maioresProdutoras" :key="colmeia.id">
              <div class="d-flex justify-space-between align-baseline">
                <span class="font-weight-bold">
                  <span class="posicao">{{ i + 1 }}</span>
                  {{ colmeia.identificacao }}
                </span>
                <span class="font-weight-bold text-primary">{{ formatarKg(colmeia.producao_kg) }}</span>
              </div>
              <div class="text-caption text-medium-emphasis mb-1">{{ colmeia.especie }} · {{ colmeia.apiario_nome }}</div>
              <v-progress-linear :model-value="(colmeia.producao_kg / maiorProducao) * 100" color="accent" bg-color="#FFE9A8" height="8" rounded />
            </div>
          </v-card-text>
          <v-card-text v-else-if="!carregando" class="text-medium-emphasis">Nenhuma colheita registrada ainda.</v-card-text>
        </v-card>
      </v-col>

      <!-- Ocupação dos apiários -->
      <v-col cols="12" md="6" lg="4">
        <v-card class="cartao anima-subir" style="--i: 6" height="100%" flat>
          <v-card-title class="bloco__titulo">
            <v-icon icon="mdi-hexagon-multiple-outline" color="primary" />
            Ocupação dos apiários
          </v-card-title>

          <v-card-text v-if="ocupacao.length > 0" class="d-grid ga-4">
            <div v-for="apiario in ocupacao" :key="apiario.id">
              <div class="d-flex justify-space-between align-baseline">
                <span class="font-weight-bold text-truncate">{{ apiario.nome }}</span>
                <span class="text-body-2 text-no-wrap ml-2">{{ apiario.instaladas }} / {{ apiario.capacidade }}</span>
              </div>
              <div class="text-caption text-medium-emphasis mb-1">{{ apiario.cidade }}/{{ apiario.uf }}</div>
              <v-progress-linear
                :model-value="apiario.percentual"
                :color="apiario.percentual >= 90 ? 'warning' : 'secondary'"
                bg-color="#EFE3DC"
                height="8"
                rounded
              />
            </div>
          </v-card-text>
          <v-card-text v-else-if="!carregando" class="text-medium-emphasis">Nenhum apiário cadastrado.</v-card-text>
        </v-card>
      </v-col>

      <!-- Atenção -->
      <v-col cols="12" lg="4">
        <v-card class="cartao anima-subir" style="--i: 7" height="100%" flat>
          <v-card-title class="bloco__titulo">
            <v-icon icon="mdi-alert-outline" color="warning" />
            Precisam de atenção
          </v-card-title>

          <v-list v-if="colmeiasSemRainha.length > 0" lines="two" class="py-0">
            <v-list-item
              v-for="colmeia in colmeiasSemRainha"
              :key="colmeia.id"
              :title="`${colmeia.identificacao} · sem rainha`"
              :subtitle="colmeia.observacoes || colmeia.apiario_nome"
            >
              <template #prepend>
                <v-avatar color="#FFE3CC" size="38">
                  <v-icon icon="mdi-crown-outline" color="warning" size="20" />
                </v-avatar>
              </template>
            </v-list-item>
          </v-list>

          <v-card-text v-else-if="!carregando" class="d-flex align-center ga-3 text-medium-emphasis">
            <v-icon icon="mdi-check-decagram-outline" color="success" />
            Todas as colmeias estão com rainha.
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
.pagina {
  max-width: 1280px;
}

.faixa {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 32px;
  border-radius: 24px;
  color: #fff;
  background: radial-gradient(120% 140% at 0% 0%, #6d4c41 0%, #3b2a20 55%, #24170f 100%);
}
.faixa__texto {
  position: relative;
  flex: 1;
  min-width: 0;
}
.faixa__etiqueta {
  display: inline-block;
  padding: 4px 12px;
  margin-bottom: 12px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #3b2a20;
  background: #ffc107;
}
.faixa h1 {
  font-size: clamp(1.6rem, 3vw, 2.3rem);
  line-height: 1.1;
  margin-bottom: 8px;
}
.faixa p {
  max-width: 46ch;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
}
.faixa__ilustracao {
  position: relative;
  display: none;
  width: 230px;
  flex: none;
  margin: -24px 8px -24px 0;
}

.indicador__icone {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  flex: none;
  /* recorte hexagonal */
  clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
}
.indicador__valor {
  font-size: 1.6rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: #3b2a20;
}

.bloco__titulo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 800;
  font-size: 1.05rem;
  padding-top: 18px;
}
.posicao {
  display: inline-grid;
  place-items: center;
  width: 22px;
  height: 22px;
  margin-right: 6px;
  border-radius: 50%;
  font-size: 0.72rem;
  color: #3b2a20;
  background: #ffe9a8;
}
.d-grid {
  display: grid;
}

@media (min-width: 720px) {
  .faixa__ilustracao {
    display: block;
  }
}
</style>
