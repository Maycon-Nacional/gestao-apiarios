<script setup>
import { ref, watch, onMounted } from 'vue'
import { useNotificacaoStore } from '@/stores/notificacao'
import api, { mensagemDeErro } from '@/services/api'
import { formatarNumero } from '@/utils/formatos'
import ApiarioForm from '@/components/ApiarioForm.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import PageHeader from '@/components/PageHeader.vue'

const notificacao = useNotificacaoStore()

const apiarios = ref([])
const carregando = ref(false)
const busca = ref('')

const dialogoForm = ref(false)
const apiarioEmEdicao = ref(null)
const salvando = ref(false)

const dialogoExcluir = ref(false)
const apiarioParaExcluir = ref(null)
const excluindo = ref(false)

const cabecalhos = [
  { title: 'Nome', key: 'nome' },
  { title: 'Endereço', key: 'logradouro', sortable: false },
  { title: 'Cidade/UF', key: 'cidade' },
  { title: 'CEP', key: 'cep' },
  { title: 'Capacidade', key: 'capacidade', align: 'end' },
  { title: 'Ações', key: 'acoes', sortable: false, align: 'center', width: 120 },
]

async function carregarApiarios() {
  carregando.value = true
  try {
    const params = busca.value?.trim() ? { nome: busca.value.trim() } : {}
    const { data } = await api.get('/apiarios', { params })
    apiarios.value = data
  } catch (erro) {
    if (!erro.sessaoEncerrada) notificacao.erro(mensagemDeErro(erro, 'Erro ao carregar os apiários.'))
  } finally {
    carregando.value = false
  }
}

let temporizador = null
watch(busca, () => {
  clearTimeout(temporizador)
  temporizador = setTimeout(carregarApiarios, 400)
})

function novoApiario() {
  apiarioEmEdicao.value = null
  dialogoForm.value = true
}

function editarApiario(item) {
  apiarioEmEdicao.value = { ...item }
  dialogoForm.value = true
}

async function salvarApiario(dados) {
  salvando.value = true
  try {
    if (apiarioEmEdicao.value?.id) {
      await api.put(`/apiarios/${apiarioEmEdicao.value.id}`, dados)
      notificacao.sucesso('Apiário atualizado com sucesso!')
    } else {
      await api.post('/apiarios', dados)
      notificacao.sucesso('Apiário cadastrado com sucesso!')
    }
    dialogoForm.value = false
    await carregarApiarios()
  } catch (erro) {
    if (!erro.sessaoEncerrada) notificacao.erro(mensagemDeErro(erro, 'Erro ao salvar o apiário.'))
  } finally {
    salvando.value = false
  }
}

function pedirExclusao(item) {
  apiarioParaExcluir.value = item
  dialogoExcluir.value = true
}

async function excluirApiario() {
  excluindo.value = true
  try {
    await api.delete(`/apiarios/${apiarioParaExcluir.value.id}`)
    notificacao.sucesso('Apiário excluído com sucesso!')
    await carregarApiarios()
  } catch (erro) {
    if (!erro.sessaoEncerrada) notificacao.erro(mensagemDeErro(erro, 'Erro ao excluir o apiário.'))
  } finally {
    dialogoExcluir.value = false
    excluindo.value = false
  }
}

onMounted(carregarApiarios)
</script>

<template>
  <v-container class="pagina">
    <PageHeader titulo="Apiários" subtitulo="Locais onde as colmeias estão instaladas." icone="mdi-map-marker-outline">
      <template #acoes>
        <v-btn color="primary" size="large" prepend-icon="mdi-plus" class="font-weight-bold" @click="novoApiario">Novo apiário</v-btn>
      </template>
    </PageHeader>

    <v-card class="cartao anima-subir mb-4" style="--i: 1" flat>
      <v-card-text>
        <v-row dense>
          <v-col cols="12" md="5">
            <v-text-field
              v-model="busca"
              label="Buscar por nome"
              prepend-inner-icon="mdi-magnify"
              clearable
              hide-details
              @click:clear="busca = ''"
            />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <v-card class="cartao anima-subir" style="--i: 2" flat>
      <v-data-table
        :headers="cabecalhos"
        :items="apiarios"
        :loading="carregando"
        item-value="id"
        items-per-page-text="Itens por página"
        loading-text="Carregando apiários..."
        no-data-text="Nenhum apiário encontrado."
        hover
      >
        <template #item.nome="{ item }">
          <span class="font-weight-medium">{{ item.nome }}</span>
        </template>

        <template #item.logradouro="{ item }">
          {{ item.logradouro || '—' }}
          <div v-if="item.bairro" class="text-caption text-medium-emphasis">{{ item.bairro }}</div>
        </template>

        <template #item.cidade="{ item }">{{ item.cidade }}/{{ item.uf }}</template>

        <template #item.capacidade="{ item }">{{ formatarNumero(item.capacidade) }} colmeias</template>

        <template #item.acoes="{ item }">
          <v-btn
            icon="mdi-pencil"
            size="small"
            variant="text"
            color="primary"
            title="Editar"
            aria-label="Editar"
            @click="editarApiario(item)"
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

    <ApiarioForm v-model="dialogoForm" :apiario="apiarioEmEdicao" :salvando="salvando" @salvar="salvarApiario" />

    <ConfirmDialog
      v-model="dialogoExcluir"
      titulo="Excluir apiário"
      :mensagem="`Deseja realmente excluir o apiário &quot;${apiarioParaExcluir?.nome}&quot;? Esta ação não pode ser desfeita.`"
      :carregando="excluindo"
      @confirmar="excluirApiario"
    />
  </v-container>
</template>

<style scoped>
.pagina {
  max-width: 1280px;
}
</style>
