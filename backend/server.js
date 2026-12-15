import 'dotenv/config'
import app from './index.js'

const PORT = process.env.PORT || 3000

if (!process.env.JWT_SECRET) {
  console.error('Defina JWT_SECRET no arquivo .env (veja .env.example).')
  process.exit(1)
}

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`)
})
