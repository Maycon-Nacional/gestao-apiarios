import jwt from 'jsonwebtoken'

// Valida o cabeçalho "Authorization: Bearer <token>".
// Token ausente, mal formado, inválido ou expirado => 401 (nunca 500).
export function verifyToken(req, res, next) {
  const cabecalho = req.headers.authorization

  if (!cabecalho || typeof cabecalho !== 'string') {
    return res.status(401).json({ erro: 'Token não informado.' })
  }

  const partes = cabecalho.trim().split(/\s+/)
  if (partes.length !== 2 || partes[0] !== 'Bearer') {
    return res.status(401).json({ erro: 'Cabeçalho Authorization mal formado. Use: Bearer <token>.' })
  }

  try {
    // verifica a assinatura e a validade (expiração) do token
    req.usuario = jwt.verify(partes[1], process.env.JWT_SECRET)
    next()
  } catch (erro) {
    const mensagem = erro.name === 'TokenExpiredError' ? 'Token expirado.' : 'Token inválido.'
    return res.status(401).json({ erro: mensagem })
  }
}
