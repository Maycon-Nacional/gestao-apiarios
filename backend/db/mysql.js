import 'dotenv/config'
import mysql from 'mysql2/promise'

// Pool de conexões configurado pelas variáveis de ambiente (.env)
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'gestao_apiarios',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true, // DATE volta como 'AAAA-MM-DD'
})

export default db
