const router = require('express').Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { Usuario } = require('../models')

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ mensaje: 'Email y contraseña requeridos' })
    }

    const usuario = await Usuario.findOne({ where: { email, activo: true } })
    if (!usuario) {
      return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' })
    }

    const ok = await bcrypt.compare(password, usuario.password_hash)
    if (!ok) {
      return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' })
    }

    const token = jwt.sign(
      { id: usuario.id, nombre: usuario.nombre, apellido: usuario.apellido, email: usuario.email, rol: usuario.rol, colegio_id: usuario.colegio_id },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    )

    res.json({
      token,
      user: { id: usuario.id, nombre: usuario.nombre, apellido: usuario.apellido, email: usuario.email, rol: usuario.rol }
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ mensaje: 'Error interno' })
  }
})

module.exports = router
