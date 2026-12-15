// Formata 'AAAA-MM-DD' como 'DD/MM/AAAA'
export function formatarData(data) {
  if (!data) return ''
  const [ano, mes, dia] = String(data).slice(0, 10).split('-')
  return `${dia}/${mes}/${ano}`
}

// Formata a produção de mel em quilos: 28.5 -> '28,5 kg'
export function formatarKg(valor) {
  const numero = Number(valor) || 0
  return `${numero.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} kg`
}

export function formatarNumero(valor) {
  return Number(valor).toLocaleString('pt-BR')
}

// Lista de espécies sugeridas no formulário de colmeia
export const ESPECIES = [
  'Apis mellifera (africanizada)',
  'Apis mellifera (europeia)',
  'Jataí (Tetragonisca angustula)',
  'Mandaçaia (Melipona quadrifasciata)',
  'Uruçu (Melipona scutellaris)',
  'Tiúba (Melipona fasciculata)',
  'Iraí (Nannotrigona testaceicornis)',
]
