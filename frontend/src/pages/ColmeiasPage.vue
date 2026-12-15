<script setup>
import { ref, reactive, watch, onMounted } from 'vue'
import { useNotificacaoStore } from '@/stores/notificacao'
import api, { mensagemDeErro } from '@/services/api'
import { formatarData, formatarKg } from '@/utils/formatos'
import ColmeiaForm from '@/components/ColmeiaForm.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import PageHeader from '@/components/PageHeader.vue'

const notificacao = useNotificacaoStore()

const colmeias = ref([])
const apiarios = ref([])
const carregando = ref(false)
const carregandoApiarios = ref(false)

// Filtros enviados à API por query string
const filtros = reactive({ identificacao: '', apiario_id: null, rainha_presente: null })
const opcoesRainha = [
  { titulo: 'Com rainha', valor: 'true' },
  { titulo: 'Sem rainha', valor: 'false' },
]

const dialogoForm = ref(false)
const colmeiaEmEdicao = ref(null)
const salvando = ref(false)
const abrindoId = ref(null)

const dialogoExcluir = ref(false)
const colmeiaParaExcluir = ref(null)
const excluindo = ref(false)

const cabecalhos = [
  { title: 'Identificação', key: 'identificacao' },
  { title: 'Espécie', key: 'especie' },
  { title: 'Apiário', key: 'apiario_nome' },
  { title: 'Instalada em', key: 'data_instalacao' },
  { title: 'Última safra', key: 'producao_kg', align: 'end' },
  { title: 'Quadros', key: 'quadros', align: 'end' },
  { title: 'Rainha', key: 'rainha_presente', align: 'center' },
  { title: 'Ações', key: 'acoes', sortable: false, align: 'center', width: 120 },
]

async function carregarColmeias() {
  carregando.value = true
  try {
    const params = {}
    if (filtros.identificacao?.trim()) params.identificacao = filtros.identificacao.trim()
    if (filtros.apiario_id) params.apiario_id = filtros.apiario_id
    if (filtros.rainha_presente) params.rainha_presente = filtros.rainha_presente

    const { data } = await api.get('/colmeias', { params })
    colmeias.value = data
  } catch (erro) {
    if (!erro.sessaoEncerrada) notificacao.erro(mensagemDeErro(erro, 'Erro ao carregar as colmeias.'))
  } finally {
    carregando.value = false
  }
}

async function carregarApiarios() {
  carregandoApiarios.value = true
  try {
    const { data } = await api.get('/apiarios')
    apiarios.value = data
  } catch (erro) {
    if (!erro.sessaoEncerrada) notificacao.erro(mensagemDeErro(erro, 'Erro ao carregar os apiários.'))
  } finally {
    carregandoApiarios.value = false
  }
}

// Refaz a busca quando um filtro muda (com um pequeno atraso para o texto digitado)
let temporizador = null
watch(filtros, () => {
  clearTimeout(temporizador)
  temporizador = setTimeout(carregarColmeias, 400)
})

function limparFiltros() {
  filtros.identificacao = ''
  filtros.apiario_id = null
  filtros.rainha_presente = null
}

function novaColmeia() {
  colmeiaEmEdicao.value = null
  dialogoForm.value = true
}

// Edição: busca o registro atualizado na API (GET /colmeias/:id) antes de abrir o formulário
async function editarColmeia(item) {
  abrindoId.value = item.id
  try {
    const { data } = await api.get(`/colmeias/${item.id}`)
    colmeiaEmEdicao.value = data
    dialogoForm.value = true
  } catch (erro) {
    if (!erro.sessaoEncerrada) notificacao.erro(mensagemDeErro(erro, 'Erro ao carregar a colmeia.'))
    if (erro.response?.status === 404) carregarColmeias()
  } finally {
    abrindoId.value = null
  }
}

async function salvarColmeia(dados) {
  salvando.value = true
  try {
    if (colmeiaEmEdicao.value?.id) {
      await api.put(`/colmeias/${colmeiaEmEdicao.value.id}`, dados)
      notificacao.sucesso('Colmeia atualizada com sucesso!')
    } else {
      await api.post('/colmeias', dados)
      notificacao.sucesso('Colmeia cadastrada com sucesso!')
    }
    dialogoForm.value = false
    await carregarColmeias()
  } catch (erro) {
    if (!erro.sessaoEncerrada) notificacao.erro(mensagemDeErro(erro, 'Erro ao salvar a colmeia.'))
  } finally {
    salvando.value = false
  }
}

function pedirExclusao(item) {
  colmeiaParaExcluir.value = item
  dialogoExcluir.value = true
}

async function excluirColmeia() {
  excluindo.value = true
  try {
    await api.delete(`/colmeias/${colmeiaParaExcluir.value.id}`)
    notificacao.sucesso('Colmeia excluída com sucesso!')
    dialogoExcluir.value = false
    await carregarColmeias()
  } catch (erro) {
    if (!erro.sessaoEncerrada) notificacao.erro(mensagemDeErro(erro, 'Erro ao excluir a colmeia.'))
  } finally {
    excluindo.value = false
  }
}

onMounted(() => {
  carregarColmeias()
  carregarApiarios()
})
</script>

<template>
  <v-container class="pagina">
    <PageHeader titulo="Colmeias" subtitulo="Cadastre e acompanhe cada colmeia dos seus apiários." icone="mdi-beehive-outline">
      <template #acoes>
        <v-btn color="primary" size="large" prepend-icon="mdi-plus" class="font-weight-bold" @click="novaColmeia">Nova colmeia</v-btn>
      </template>
    </PageHeader>

    <v-card class="cartao anima-subir mb-4" style="--i: 1" flat>
      <v-card-text>
        <v-row dense align="center">
          <v-col cols="12" md="4">
            <v-text-field
              v-model="filtros.identificacao"
              label="Buscar por identificação"
              prepend-inner-icon="mdi-magnify"
              clearable
              hide-details
              @click:clear="filtros.identificacao = ''"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="filtros.apiario_id"
              :items="apiarios"
              item-title="nome"
              item-value="id"
              label="Apiário"
              prepend-inner-icon="mdi-map-marker"
              :loading="carregandoApiarios"
              no-data-text="Nenhum apiário cadastrado"
              clearable
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="filtros.rainha_presente"
              :items="opcoesRainha"
              item-title="titulo"
              item-value="valor"
              label="Rainha"
              prepend-inner-icon="mdi-crown-outline"
              clearable
              hide-details
            />
          </v-col>
          <v-col cols="12" md="1" class="text-right">
            <v-btn variant="text" icon="mdi-filter-off" title="Limpar filtros" aria-label="Limpar filtros" @click="limparFiltros" />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <v-card class="cartao anima-subir" style="--i: 2" flat>
      <v-data-table
        :headers="cabecalhos"
        :items="colmeias"
        :loading="carregando"
        item-value="id"
        items-per-page-text="Itens por página"
        loading-text="Carregando colmeias..."
        no-data-text="Nenhuma colmeia encontrada."
        hover
      >
        <template #item.identificacao="{ item }">
          <div class="font-weight-medium">{{ item.identificacao }}</div>
          <div v-if="item.observacoes" class="text-caption text-medium-emphasis text-truncate" style="max-width: 240px">
            {{ item.observacoes }}
          </div>
        </template>

        <template #item.apiario_nome="{ item }">
          {{ item.apiario_nome }}
          <div class="text-caption text-medium-emphasis">{{ item.apiario_cidade }}</div>
        </template>

        <template #item.data_instalacao="{ item }">{{ formatarData(item.data_instalacao) }}</template>

        <template #item.producao_kg="{ item }">{{ formatarKg(item.producao_kg) }}</template>

        <template #item.rainha_presente="{ item }">
          <v-chip :color="item.rainha_presente ? 'success' : 'warning'" size="small" variant="tonal">
            <v-icon start :icon="item.rainha_presente ? 'mdi-crown' : 'mdi-alert'" />
            {{ item.rainha_presente ? 'Presente' : 'Ausente' }}
          </v-chip>
        </template>

        <template #item.acoes="{ item }">
          <v-btn
            icon="mdi-pencil"
            size="small"
            variant="text"
            color="primary"
            title="Editar"
            aria-label="Editar"
            :loading="abrindoId === item.id"
            @click="editarColmeia(item)"
          />
          <v-btn
            icon="mdi-delete"
            size="small"
            variant="text"
            color="error"
            title="Excluir"
            aria-label="Excluir"
            @click="pedirExclusao(item)"
          />
        </template>
      </v-data-table>
    </v-card>

    <ColmeiaForm
      v-model="dialogoForm"
      :colmeia="colmeiaEmEdicao"
      :apiarios="apiarios"
      :carregando-apiarios="carregandoApiarios"
      :salvando="salvando"
      @salvar="salvarColmeia"
    />

    <ConfirmDialog
      v-model="dialogoExcluir"
      titulo="Excluir colmeia"
      :mensagem="`Deseja realmente excluir a colmeia &quot;${colmeiaParaExcluir?.identificacao}&quot;? Esta ação não pode ser desfeita.`"
      :carregando="excluindo"
      @confirmar="excluirColmeia"
    />
  </v-container>
</template>

<style scoped>
.pagina {
  max-width: 1280px;
}
</style>
