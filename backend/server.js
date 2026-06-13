require('dotenv').config()
const express = require('express')
const cors = require('cors')
const { sequelize } = require('./src/models')

const app = express()

app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use('/api/auth', require('./src/routes/auth'))
app.use('/api/profesor', require('./src/routes/profesor'))

app.get('/api/health', (req, res) => res.json({ ok: true }))

const PORT = process.env.PORT || 3000

async function iniciar() {
  try {
    await sequelize.authenticate()
    console.log('✅ Base de datos conectada')

    await sequelize.sync({ alter: true })
    console.log('✅ Tablas sincronizadas')

    const seed = require('./src/seeders/demo')
    await seed()

    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`)
    })
  } catch (err) {
    console.error('❌ Error al iniciar:', err)
    process.exit(1)
  }
}

iniciar()
