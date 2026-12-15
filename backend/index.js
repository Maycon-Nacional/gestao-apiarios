import express from 'express'
import cors from 'cors'

import authRoutes from './routes/authRoutes.js'
import apiariosRoutes from './routes/apiariosRoutes.js'
import colmeiasRoutes from './routes/colmeiasRoutes.js'
import { verifyToken } from './middlewares/verifyToken.js'

const app = express()

app.use(cors())
app.use(express.json())

// Rotas públicas: login e cadastro de usuário
app.use('/', authRoutes)

// Rotas protegidas: todas as rotas das duas entidades exigem token válido
app.use('/apiarios', verifyToken, apiariosRoutes)
app.use('/colmeias', verifyToken, colmeiasRoutes)

// Rota não encontrada
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada.' })
})

// Tratamento de erros (ex.: JSON mal formado no corpo da requisição)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição.' })
  }
  console.error(err)
  res.status(500).json({ erro: 'Erro interno do servidor.' })
})

export default app
