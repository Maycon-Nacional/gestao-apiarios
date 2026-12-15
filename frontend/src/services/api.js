import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 10000,
})

// Rotas públicas da API: nelas um 401 significa "credenciais erradas", não sessão expirada
const ROTAS_PUBLICAS = ['/login', '/usuarios']

export function configurarInterceptors({ obterToken, aoPerderSessao }) {
  // Toda requisição leva o cabeçalho Authorization: Bearer <token>
  api.interceptors.request.use((config) => {
    const token = obterToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  // 401 ou 403 em rota protegida: encerra a sessão e volta ao login
  api.interceptors.response.use(
    (resposta) => resposta,
    (erro) => {
      const status = erro.response?.status
      const rotaPublica = ROTAS_PUBLICAS.includes(erro.config?.url)
      if ((status === 401 || status === 403) && !rotaPublica) {
        erro.sessaoEncerrada = true
        aoPerderSessao()
      }
      return Promise.reject(erro)
    }
  )
}

// Extrai uma mensagem amigável de um erro do Axios
export function mensagemDeErro(erro, padrao = 'Ocorreu um erro. Tente novamente.') {
  if (erro.response?.data?.erro) return erro.response.data.erro
  if (erro.code === 'ERR_NETWORK') return 'Não foi possível conectar à API. Verifique se o back-end está rodando.'
  if (erro.code === 'ECONNABORTED') return 'A API demorou para responder.'
  return padrao
}

export default api
