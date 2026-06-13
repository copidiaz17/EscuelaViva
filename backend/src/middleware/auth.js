const jwt = require('jsonwebtoken')

function autenticar(req, res, next) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'No autenticado' })
  }
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET)
    req.usuario = payload
    next()
  } catch {
    res.status(401).json({ mensaje: 'Token inválido' })
  }
}

function roles(...permitidos) {
  return (req, res, next) => {
    if (!permitidos.includes(req.usuario?.rol)) {
      return res.status(403).json({ mensaje: 'Sin permiso' })
    }
    next()
  }
}

module.exports = { autenticar, roles }
