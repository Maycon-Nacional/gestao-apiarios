import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../db/mysql.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// POST /login  { email, senha }
export async function login(req, res) {
  try {
    const { email, senha } = req.body || {}

    if (typeof email !== 'string' || typeof senha !== 'string' || !email.trim() || !senha) {
      return res.status(400).json({ erro: 'Informe e-mail e senha.' })
    }

    const [linhas] = await db.query(
      'SELECT id, nome, email, senha_hash FROM usuarios WHERE email = ?',
      [email.trim().toLowerCase()]
    )
    const usuario = linhas[0]

    const senhaConfere = usuario ? await bcrypt.compare(senha, usuario.senha_hash) : false
    if (!senhaConfere) {
      return res.status(401).json({ erro: 'E-mail ou senha incorretos.' })
    }

    const dados = { id: usuario.id, nome: usuario.nome, email: usuario.email }
    const token = jwt.sign(dados, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    })

    res.status(200).json({ token, usuario: dados })
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao fazer login.' })
  }
}

// POST /usuarios  { nome, email, senha }
export async function cadastrarUsuario(req, res) {
  try {
    const { nome, email, senha } = req.body || {}
    const erros = []

    if (typeof nome !== 'string' || nome.trim().length < 3) erros.push('Nome deve ter pelo menos 3 caracteres.')
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) erros.push('E-mail inválido.')
    if (typeof senha !== 'string' || senha.length < 6) erros.push('Senha deve ter pelo menos 6 caracteres.')

    if (erros.length > 0) {
      return res.status(400).json({ erro: erros.join(' '), erros })
    }

    const emailNormalizado = email.trim().toLowerCase()

    const [existentes] = await db.query('SELECT id FROM usuarios WHERE email = ?', [emailNormalizado])
    if (existentes.length > 0) {
      return res.status(400).json({ erro: 'Já existe um usuário com este e-mail.' })
    }

    const senhaHash = await bcrypt.hash(senha, 10)
    const [resultado] = await db.query(
      'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
      [nome.trim(), emailNormalizado, senhaHash]
    )

    res.status(201).json({ id: resultado.insertId, nome: nome.trim(), email: emailNormalizado })
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao cadastrar usuário.' })
  }
}
