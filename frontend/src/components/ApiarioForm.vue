<script setup>
// Formulário de cadastro/edição de apiário (entidade secundária)
// O endereço é preenchido automaticamente pela API pública ViaCEP.
import { ref, computed, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { buscarCep } from '@/services/viacep'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  apiario: { type: Object, default: null }, // null = novo apiário
  salvando: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue', 'salvar'])

const { mobile } = useDisplay()
const formRef = ref(null)

const formVazio = () => ({
  nome: '',
  cep: '',
  logradouro: '',
  bairro: '',
  cidade: '',
  uf: '',
  capacidade: null,
})
const form = ref(formVazio())

const buscandoCep = ref(false)
const erroCep = ref('')
const avisoCep = ref('')

const editando = computed(() => Boolean(props.apiario?.id))

watch(
  () => props.modelValue,
  (aberto) => {
    if (!aberto) return
    form.value = props.apiario
      ? {
          nome: props.apiario.nome,
          cep: props.apiario.cep,
          logradouro: props.apiario.logradouro || '',
          bairro: props.apiario.bairro || '',
          cidade: props.apiario.cidade,
          uf: props.apiario.uf,
          capacidade: props.apiario.capacidade,
        }
      : formVazio()
    erroCep.value = ''
    avisoCep.value = ''
    formRef.value?.resetValidation()
  }
)

const regras = {
  nome: [
    (v) => Boolean(v && v.trim()) || 'Informe o nome do apiário.',
    (v) => (v || '').trim().length >= 3 || 'O nome deve ter pelo menos 3 caracteres.',
    (v) => (v || '').length <= 100 || 'O nome deve ter no máximo 100 caracteres.',
  ],
  cep: [
    (v) => Boolean(v) || 'Informe o CEP.',
    (v) => (v || '').replace(/\D/g, '').length === 8 || 'O CEP deve ter 8 dígitos.',
  ],
  cidade: [(v) => Boolean(v && v.trim()) || 'Informe a cidade.'],
  uf: [(v) => /^[A-Za-z]{2}$/.test(v || '') || 'Informe a UF com 2 letras.'],
  capacidade: [
    (v) => (v !== '' && v !== null && v !== undefined) || 'Informe a capacidade.',
    (v) => (Number.isInteger(Number(v)) && Number(v) > 0) || 'A capacidade deve ser um número inteiro maior que zero.',
  ],
}

// Aplica a máscara 00000-000 enquanto o usuário digita
function formatarCep(valor) {
  const digitos = String(valor || '').replace(/\D/g, '').slice(0, 8)
  return digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos
}

function aoDigitarCep(valor) {
  form.value.cep = formatarCep(valor)
  erroCep.value = ''
  avisoCep.value = ''
  if (form.value.cep.length === 9) consultarCep()
}

async function consultarCep() {
  if (form.value.cep.replace(/\D/g, '').length !== 8 || buscandoCep.value) return

  buscandoCep.value = true
  erroCep.value = ''
  avisoCep.value = ''
  try {
    const endereco = await buscarCep(form.value.cep)
    form.value.logradouro = endereco.logradouro
    form.value.bairro = endereco.bairro
    form.value.cidade = endereco.cidade
    form.value.uf = endereco.uf
    avisoCep.value = 'Endereço preenchido pelo ViaCEP.'
  } catch (erro) {
    erroCep.value = `${erro.message} Preencha o endereço manualmente.`
  } finally {
    buscandoCep.value = false
  }
}

function fechar() {
  emit('update:modelValue', false)
}

async function enviar() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  emit('salvar', {
    nome: form.value.nome.trim(),
    cep: form.value.cep,
    logradouro: form.value.logradouro.trim(),
    bairro: form.value.bairro.trim(),
    cidade: form.value.cidade.trim(),
    uf: form.value.uf.toUpperCase(),
    capacidade: Number(form.value.capacidade),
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
        <v-icon :icon="editando ? 'mdi-pencil' : 'mdi-map-marker-plus'" color="primary" />
        {{ editando ? 'Editar apiário' : 'Novo apiário' }}
      </v-card-title>

      <v-card-text>
        <v-form ref="formRef" :disabled="salvando" @submit.prevent="enviar">
          <v-row dense>
            <v-col cols="12" md="8">
              <v-text-field
                v-model="form.nome"
                label="Nome do apiário *"
                :rules="regras.nome"
                prepend-inner-icon="mdi-flower"
              />
            </v-col>

            <v-col cols="12" md="4">
              <v-text-field
                v-model="form.capacidade"
                type="number"
                min="1"
                step="1"
                label="Capacidade *"
                suffix="colmeias"
                :rules="regras.capacidade"
              />
            </v-col>

            <v-col cols="12" sm="5" md="4">
              <v-text-field
                :model-value="form.cep"
                label="CEP *"
                placeholder="00000-000"
                inputmode="numeric"
                maxlength="9"
                :rules="regras.cep"
                :loading="buscandoCep"
                :error-messages="erroCep"
                :hint="avisoCep || 'Digite o CEP para buscar o endereço'"
                persistent-hint
                append-inner-icon="mdi-magnify"
                @update:model-value="aoDigitarCep"
                @click:append-inner="consultarCep"
              />
            </v-col>

            <v-col cols="12" sm="7" md="8">
              <v-text-field v-model="form.logradouro" label="Logradouro / estrada" :disabled="buscandoCep" />
            </v-col>

            <v-col cols="12" md="5">
              <v-text-field v-model="form.bairro" label="Bairro / localidade" :disabled="buscandoCep" />
            </v-col>

            <v-col cols="8" md="5">
              <v-text-field v-model="form.cidade" label="Cidade *" :rules="regras.cidade" :disabled="buscandoCep" />
            </v-col>

            <v-col cols="4" md="2">
              <v-text-field v-model="form.uf" label="UF *" maxlength="2" :rules="regras.uf" :disabled="buscandoCep" />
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
