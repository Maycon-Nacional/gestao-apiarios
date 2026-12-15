<script setup>
// Formulário de cadastro/edição de colmeia (entidade principal)
import { ref, computed, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { ESPECIES } from '@/utils/formatos'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  colmeia: { type: Object, default: null }, // null = nova colmeia
  apiarios: { type: Array, default: () => [] },
  carregandoApiarios: { type: Boolean, default: false },
  salvando: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue', 'salvar'])

const { mobile } = useDisplay()
const formRef = ref(null)

const formVazio = () => ({
  identificacao: '',
  especie: null,
  data_instalacao: '',
  producao_kg: 0,
  quadros: 10,
  rainha_presente: true,
  observacoes: '',
  apiario_id: null,
})
const form = ref(formVazio())

const editando = computed(() => Boolean(props.colmeia?.id))

// Garante que a espécie já gravada apareça na lista, mesmo que não seja uma das sugeridas
const especies = computed(() =>
  form.value.especie && !ESPECIES.includes(form.value.especie) ? [...ESPECIES, form.value.especie] : ESPECIES
)

// Ao abrir o diálogo, carrega o registro (edição) ou limpa o formulário (cadastro)
watch(
  () => props.modelValue,
  (aberto) => {
    if (!aberto) return
    form.value = props.colmeia
      ? {
          identificacao: props.colmeia.identificacao,
          especie: props.colmeia.especie,
          data_instalacao: props.colmeia.data_instalacao,
          producao_kg: props.colmeia.producao_kg,
          quadros: props.colmeia.quadros,
          rainha_presente: props.colmeia.rainha_presente,
          observacoes: props.colmeia.observacoes || '',
          apiario_id: props.colmeia.apiario_id,
        }
      : formVazio()
    formRef.value?.resetValidation()
  }
)

const regras = {
  identificacao: [
    (v) => Boolean(v && v.trim()) || 'Informe a identificação da colmeia.',
    (v) => (v || '').trim().length >= 2 || 'A identificação deve ter pelo menos 2 caracteres.',
    (v) => (v || '').length <= 60 || 'A identificação deve ter no máximo 60 caracteres.',
  ],
  especie: [(v) => Boolean(v) || 'Selecione a espécie de abelha.'],
  apiario: [(v) => Boolean(v) || 'Selecione o apiário.'],
  data: [
    (v) => Boolean(v) || 'Informe a data de instalação.',
    (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || '') || 'Data inválida.',
  ],
  producao: [
    (v) => (v !== '' && v !== null && v !== undefined) || 'Informe a produção (use 0 se ainda não houve colheita).',
    (v) => (Number.isFinite(Number(v)) && Number(v) >= 0) || 'A produção não pode ser negativa.',
  ],
  quadros: [
    (v) => (v !== '' && v !== null && v !== undefined) || 'Informe a quantidade de quadros.',
    (v) => (Number.isInteger(Number(v)) && Number(v) > 0) || 'Os quadros devem ser um número inteiro maior que zero.',
  ],
}

function fechar() {
  emit('update:modelValue', false)
}

async function enviar() {
  const { valid } = await formRef.value.validate()
  if (!valid) return // dados inválidos não são enviados

  emit('salvar', {
    identificacao: form.value.identificacao.trim(),
    especie: form.value.especie,
    data_instalacao: form.value.data_instalacao,
    producao_kg: Number(form.value.producao_kg),
    quadros: Number(form.value.quadros),
    rainha_presente: Boolean(form.value.rainha_presente),
    observacoes: form.value.observacoes.trim(),
    apiario_id: form.value.apiario_id,
  })
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="720"
    :fullscreen="mobile"
    :persistent="salvando"
    scrollable
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title class="d-flex align-center ga-2 pt-4">
        <v-icon :icon="editando ? 'mdi-pencil' : 'mdi-beehive-outline'" color="primary" />
        {{ editando ? 'Editar colmeia' : 'Nova colmeia' }}
      </v-card-title>

      <v-card-text>
        <v-form ref="formRef" :disabled="salvando" @submit.prevent="enviar">
          <v-row dense>
            <v-col cols="12" md="5">
              <v-text-field
                v-model="form.identificacao"
                label="Identificação *"
                placeholder="Ex.: FC-01"
                :rules="regras.identificacao"
                prepend-inner-icon="mdi-tag"
              />
            </v-col>

            <v-col cols="12" md="7">
              <v-autocomplete
                v-model="form.apiario_id"
                :items="apiarios"
                item-title="nome"
                item-value="id"
                label="Apiário *"
                :rules="regras.apiario"
                :loading="carregandoApiarios"
                no-data-text="Nenhum apiário cadastrado"
                prepend-inner-icon="mdi-map-marker"
              >
                <template #item="{ props: itemProps, item }">
                  <v-list-item v-bind="itemProps" :subtitle="`${item.raw.cidade}/${item.raw.uf}`" />
                </template>
              </v-autocomplete>
            </v-col>

            <v-col cols="12" md="7">
              <v-select
                v-model="form.especie"
                :items="especies"
                label="Espécie de abelha *"
                :rules="regras.especie"
                prepend-inner-icon="mdi-bee"
              />
            </v-col>

            <v-col cols="12" md="5">
              <v-text-field
                v-model="form.data_instalacao"
                type="date"
                label="Data de instalação *"
                :rules="regras.data"
                prepend-inner-icon="mdi-calendar"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.producao_kg"
                type="number"
                min="0"
                step="0.1"
                label="Mel na última safra *"
                suffix="kg"
                hint="Use 0 se ainda não houve colheita"
                :rules="regras.producao"
                prepend-inner-icon="mdi-water"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.quadros"
                type="number"
                min="1"
                step="1"
                label="Quadros *"
                :rules="regras.quadros"
                prepend-inner-icon="mdi-view-week"
              />
            </v-col>

            <v-col cols="12">
              <v-textarea v-model="form.observacoes" label="Observações da última revisão" rows="3" auto-grow />
            </v-col>

            <v-col cols="12">
              <v-switch
                v-model="form.rainha_presente"
                color="primary"
                :label="form.rainha_presente ? 'Rainha presente' : 'Colmeia sem rainha (órfã)'"
                hide-details
                inset
              />
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>

      <v-card-actions class="px-6 pb-4">
        <v-spacer />
        <v-btn variant="text" :disabled="salvando" @click="fechar">Cancelar</v-btn>
        <v-btn color="primary" variant="flat" :loading="salvando" prepend-icon="mdi-content-save" @click="enviar">
          Salvar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
