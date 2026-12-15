import db from '../db/mysql.js'

// Converte o parâmetro :id em inteiro positivo (ou null se inválido)
function lerId(valor) {
  return /^\d+$/.test(String(valor)) && Number(valor) > 0 ? Number(valor) : null
}

// Valida o corpo recebido e devolve { erros, dados }
function validar(body) {
  const erros = []
  const b = body || {}

  const nome = typeof b.nome === 'string' ? b.nome.trim() : ''
  if (nome.length < 3 || nome.length > 100) erros.push('Nome deve ter entre 3 e 100 caracteres.')

  const cepDigitos = String(b.cep ?? '').replace(/\D/g, '')
  if (cepDigitos.length !== 8) erros.push('CEP deve ter 8 dígitos.')

  const cidade = typeof b.cidade === 'string' ? b.cidade.trim() : ''
  if (!cidade || cidade.length > 100) erros.push('Cidade é obrigatória (até 100 caracteres).')

  const uf = typeof b.uf === 'string' ? b.uf.trim().toUpperCase() : ''
  if (!/^[A-Z]{2}$/.test(uf)) erros.push('UF deve ter 2 letras.')

  const capacidade = Number(b.capacidade)
  if (!Number.isInteger(capacidade) || capacidade <= 0) erros.push('Capacidade (colmeias) deve ser um número inteiro maior que zero.')

  const logradouro = typeof b.logradouro === 'string' && b.logradouro.trim() ? b.logradouro.trim() : null
  const bairro = typeof b.bairro === 'string' && b.bairro.trim() ? b.bairro.trim() : null
  if (logradouro && logradouro.length > 150) erros.push('Logradouro deve ter até 150 caracteres.')
  if (bairro && bairro.length > 100) erros.push('Bairro deve ter até 100 caracteres.')

  const cep = `${cepDigitos.slice(0, 5)}-${cepDigitos.slice(5)}`
  return { erros, dados: { nome, cep, logradouro, bairro, cidade, uf, capacidade } }
}

// GET /apiarios   (filtro opcional: ?nome=)
export async function listar(req, res) {
  try {
    const { nome } = req.query
    let sql = 'SELECT * FROM apiarios WHERE 1 = 1'
    const params = []

    if (typeof nome === 'string' && nome.trim()) {
      sql += ' AND nome LIKE ?'
      params.push(`%${nome.trim()}%`)
    }
    sql += ' ORDER BY nome'

    const [linhas] = await db.query(sql, params)
    res.status(200).json(linhas)
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao listar apiarios.' })
  }
}

// GET /apiarios/:id
export async function buscarPorId(req, res) {
  try {
    const id = lerId(req.params.id)
    if (!id) return res.status(400).json({ erro: 'Id inválido.' })

    const [linhas] = await db.query('SELECT * FROM apiarios WHERE id = ?', [id])
    if (linhas.length === 0) return res.status(404).json({ erro: 'Apiário não encontrado.' })

    res.status(200).json(linhas[0])
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao buscar apiário.' })
  }
}

// POST /apiarios
export async function cadastrar(req, res) {
  try {
    const { erros, dados } = validar(req.body)
    if (erros.length > 0) return res.status(400).json({ erro: erros.join(' '), erros })

    const [resultado] = await db.query(
      'INSERT INTO apiarios (nome, cep, logradouro, bairro, cidade, uf, capacidade) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [dados.nome, dados.cep, dados.logradouro, dados.bairro, dados.cidade, dados.uf, dados.capacidade]
    )

    res.status(201).json({ id: resultado.insertId, ...dados })
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao cadastrar apiário.' })
  }
}

// PUT /apiarios/:id
export async function atualizar(req, res) {
  try {
    const id = lerId(req.params.id)
    if (!id) return res.status(400).json({ erro: 'Id inválido.' })

    const { erros, dados } = validar(req.body)
    if (erros.length > 0) return res.status(400).json({ erro: erros.join(' '), erros })

    const [resultado] = await db.query(
      'UPDATE apiarios SET nome = ?, cep = ?, logradouro = ?, bairro = ?, cidade = ?, uf = ?, capacidade = ? WHERE id = ?',
      [dados.nome, dados.cep, dados.logradouro, dados.bairro, dados.cidade, dados.uf, dados.capacidade, id]
    )
    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Apiário não encontrado.' })

    res.status(200).json({ id, ...dados })
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao atualizar apiário.' })
  }
}

// DELETE /apiarios/:id
export async function excluir(req, res) {
  try {
    const id = lerId(req.params.id)
    if (!id) return res.status(400).json({ erro: 'Id inválido.' })

    const [resultado] = await db.query('DELETE FROM apiarios WHERE id = ?', [id])
    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Apiário não encontrado.' })

    res.status(200).json({ mensagem: 'Apiário excluído com sucesso.' })
  } catch (erro) {
    // chave estrangeira: existem colmeias ligadas a este apiário
    if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({ erro: 'Não é possível excluir: existem colmeias cadastradas neste apiário.' })
    }
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao excluir apiário.' })
  }
}
