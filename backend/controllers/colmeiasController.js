import db from '../db/mysql.js'

const SQL_BASE = `
  SELECT c.id, c.identificacao, c.especie, c.data_instalacao, c.producao_kg, c.quadros,
         c.rainha_presente, c.observacoes, c.apiario_id,
         a.nome AS apiario_nome, a.cidade AS apiario_cidade
  FROM colmeias c
  INNER JOIN apiarios a ON a.id = c.apiario_id`

function lerId(valor) {
  return /^\d+$/.test(String(valor)) && Number(valor) > 0 ? Number(valor) : null
}

// Ajusta os tipos vindos do MySQL (DECIMAL chega como string, BOOLEAN como 0/1)
function formatar(linha) {
  return {
    ...linha,
    producao_kg: Number(linha.producao_kg),
    rainha_presente: Boolean(linha.rainha_presente),
  }
}

function dataValida(texto) {
  if (typeof texto !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false
  const data = new Date(`${texto}T00:00:00Z`)
  return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === texto
}

function validar(body) {
  const erros = []
  const b = body || {}

  const identificacao = typeof b.identificacao === 'string' ? b.identificacao.trim() : ''
  if (identificacao.length < 2 || identificacao.length > 60) erros.push('Identificação deve ter entre 2 e 60 caracteres.')

  const especie = typeof b.especie === 'string' ? b.especie.trim() : ''
  if (especie.length < 3 || especie.length > 80) erros.push('Espécie deve ter entre 3 e 80 caracteres.')

  if (!dataValida(b.data_instalacao)) erros.push('Data de instalação inválida (use AAAA-MM-DD).')

  const temProducao = typeof b.producao_kg === 'number' || (typeof b.producao_kg === 'string' && b.producao_kg.trim() !== '')
  const producao = temProducao ? Number(b.producao_kg) : NaN
  if (!Number.isFinite(producao) || producao < 0 || producao > 999999.99) erros.push('Produção (kg) deve ser um número maior ou igual a zero.')

  const quadros = Number(b.quadros)
  if (b.quadros === null || b.quadros === '' || !Number.isInteger(quadros) || quadros <= 0) erros.push('Quadros deve ser um número inteiro maior que zero.')

  if (typeof b.rainha_presente !== 'boolean') erros.push('Rainha presente deve ser verdadeiro ou falso.')

  const observacoes = typeof b.observacoes === 'string' && b.observacoes.trim() ? b.observacoes.trim() : null

  const apiarioId = Number(b.apiario_id)
  if (b.apiario_id === null || b.apiario_id === '' || !Number.isInteger(apiarioId) || apiarioId <= 0) erros.push('Apiário é obrigatório.')

  return {
    erros,
    dados: {
      identificacao,
      especie,
      data_instalacao: b.data_instalacao,
      producao_kg: producao,
      quadros,
      rainha_presente: b.rainha_presente,
      observacoes,
      apiario_id: apiarioId,
    },
  }
}

async function apiarioExiste(id) {
  const [linhas] = await db.query('SELECT id FROM apiarios WHERE id = ?', [id])
  return linhas.length > 0
}

// GET /colmeias?identificacao=&apiario_id=&rainha_presente=true|false   (filtros combináveis)
export async function listar(req, res) {
  try {
    const { identificacao, apiario_id: apiarioId, rainha_presente: rainha } = req.query
    let sql = `${SQL_BASE} WHERE 1 = 1`
    const params = []

    if (typeof identificacao === 'string' && identificacao.trim()) {
      sql += ' AND c.identificacao LIKE ?'
      params.push(`%${identificacao.trim()}%`)
    }

    if (apiarioId !== undefined && apiarioId !== '') {
      const id = lerId(apiarioId)
      if (!id) return res.status(400).json({ erro: 'Filtro apiario_id inválido.' })
      sql += ' AND c.apiario_id = ?'
      params.push(id)
    }

    if (rainha !== undefined && rainha !== '') {
      if (rainha !== 'true' && rainha !== 'false') {
        return res.status(400).json({ erro: 'Filtro rainha_presente deve ser true ou false.' })
      }
      sql += ' AND c.rainha_presente = ?'
      params.push(rainha === 'true' ? 1 : 0)
    }

    sql += ' ORDER BY c.identificacao'

    const [linhas] = await db.query(sql, params)
    res.status(200).json(linhas.map(formatar))
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao listar colmeias.' })
  }
}

// GET /colmeias/:id
export async function buscarPorId(req, res) {
  try {
    const id = lerId(req.params.id)
    if (!id) return res.status(400).json({ erro: 'Id inválido.' })

    const [linhas] = await db.query(`${SQL_BASE} WHERE c.id = ?`, [id])
    if (linhas.length === 0) return res.status(404).json({ erro: 'Colmeia não encontrada.' })

    res.status(200).json(formatar(linhas[0]))
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao buscar colmeia.' })
  }
}

// POST /colmeias
export async function cadastrar(req, res) {
  try {
    const { erros, dados } = validar(req.body)
    if (erros.length > 0) return res.status(400).json({ erro: erros.join(' '), erros })

    if (!(await apiarioExiste(dados.apiario_id))) {
      return res.status(400).json({ erro: 'O apiário informado não existe.' })
    }

    const [resultado] = await db.query(
      `INSERT INTO colmeias (identificacao, especie, data_instalacao, producao_kg, quadros, rainha_presente, observacoes, apiario_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [dados.identificacao, dados.especie, dados.data_instalacao, dados.producao_kg, dados.quadros, dados.rainha_presente, dados.observacoes, dados.apiario_id]
    )

    const [linhas] = await db.query(`${SQL_BASE} WHERE c.id = ?`, [resultado.insertId])
    res.status(201).json(formatar(linhas[0]))
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao cadastrar colmeia.' })
  }
}

// PUT /colmeias/:id
export async function atualizar(req, res) {
  try {
    const id = lerId(req.params.id)
    if (!id) return res.status(400).json({ erro: 'Id inválido.' })

    const { erros, dados } = validar(req.body)
    if (erros.length > 0) return res.status(400).json({ erro: erros.join(' '), erros })

    const [existentes] = await db.query('SELECT id FROM colmeias WHERE id = ?', [id])
    if (existentes.length === 0) return res.status(404).json({ erro: 'Colmeia não encontrada.' })

    if (!(await apiarioExiste(dados.apiario_id))) {
      return res.status(400).json({ erro: 'O apiário informado não existe.' })
    }

    await db.query(
      `UPDATE colmeias
       SET identificacao = ?, especie = ?, data_instalacao = ?, producao_kg = ?, quadros = ?,
           rainha_presente = ?, observacoes = ?, apiario_id = ?
       WHERE id = ?`,
      [dados.identificacao, dados.especie, dados.data_instalacao, dados.producao_kg, dados.quadros, dados.rainha_presente, dados.observacoes, dados.apiario_id, id]
    )

    const [linhas] = await db.query(`${SQL_BASE} WHERE c.id = ?`, [id])
    res.status(200).json(formatar(linhas[0]))
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao atualizar colmeia.' })
  }
}

// DELETE /colmeias/:id
export async function excluir(req, res) {
  try {
    const id = lerId(req.params.id)
    if (!id) return res.status(400).json({ erro: 'Id inválido.' })

    const [resultado] = await db.query('DELETE FROM colmeias WHERE id = ?', [id])
    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Colmeia não encontrada.' })

    res.status(200).json({ mensagem: 'Colmeia excluída com sucesso.' })
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao excluir colmeia.' })
  }
}
