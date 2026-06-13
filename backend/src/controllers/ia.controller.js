const Anthropic = require('@anthropic-ai/sdk')
const { Alumno, Division, Usuario, LogIA } = require('../models')

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

async function obtenerListaAlumnos(cursoId) {
  const alumnos = await Alumno.findAll({
    where: { division_id: cursoId },
    include: [{ model: Usuario, attributes: ['nombre', 'apellido'] }]
  })
  return alumnos.map(a => ({
    id: a.id,
    nombre: `${a.Usuario.apellido}, ${a.Usuario.nombre}`
  }))
}

async function logearUso(usuarioId, tipo, usage) {
  try {
    const costoInput = (usage.input_tokens / 1_000_000) * 3.0
    const costoOutput = (usage.output_tokens / 1_000_000) * 15.0
    await LogIA.create({
      usuario_id: usuarioId,
      tipo,
      prompt_tokens: usage.input_tokens,
      completion_tokens: usage.output_tokens,
      costo_estimado: costoInput + costoOutput
    })
  } catch (e) {
    console.error('Error logueando uso IA:', e.message)
  }
}

async function interpretarFoto(req, res) {
  try {
    if (!req.file) return res.status(400).json({ mensaje: 'No se recibió ninguna foto' })

    const { cursoId } = req.body
    const alumnos = await obtenerListaAlumnos(cursoId).catch(() => [])

    const listaTexto = alumnos.length > 0
      ? alumnos.map(a => a.nombre).join(', ')
      : 'No disponible'

    const imageBase64 = req.file.buffer.toString('base64')
    const mediaType = req.file.mimetype

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: mediaType, data: imageBase64 }
          },
          {
            type: 'text',
            text: `Analizá esta foto del cuaderno de un profesor argentino. Contiene notas de una evaluación.
Los alumnos del curso son: ${listaTexto}

Extraé para cada alumno: nombre (hacé matching con la lista), nota (número del 1 al 10), ausente (boolean), observación si hay.

Respondé SOLO en formato JSON con esta estructura exacta:
{
  "evaluaciones": [
    {"alumno": "Apellido, Nombre", "alumno_id": null, "nota": 7, "ausente": false, "observacion": "", "duda": ""},
    {"alumno": "Apellido, Nombre", "alumno_id": null, "nota": null, "ausente": true, "observacion": "", "duda": ""}
  ],
  "confianza": "alta",
  "dudas_generales": []
}

Si no estás seguro de un nombre o nota, completá el campo "duda" con tu incertidumbre.`
          }
        ]
      }]
    })

    await logearUso(req.usuario.id, 'foto', response.usage)

    const texto = response.content[0].text
    const jsonMatch = texto.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return res.status(422).json({ mensaje: 'No se pudo interpretar la imagen' })

    const resultado = JSON.parse(jsonMatch[0])

    // Hacer matching de IDs
    const notasConIds = resultado.evaluaciones.map(e => {
      const match = alumnos.find(a => a.nombre.toLowerCase() === e.alumno.toLowerCase())
      return { ...e, alumno_id: match?.id || null }
    })

    res.json({ notas: notasConIds, confianza: resultado.confianza, dudas: resultado.dudas_generales })
  } catch (err) {
    console.error('Error interpretando foto:', err)
    res.status(500).json({ mensaje: 'Error al procesar la imagen con IA' })
  }
}

async function interpretarVoz(req, res) {
  try {
    const { texto, cursoId } = req.body
    if (!texto?.trim()) return res.status(400).json({ mensaje: 'No se recibió texto' })

    const alumnos = await obtenerListaAlumnos(cursoId).catch(() => [])
    const listaTexto = alumnos.length > 0
      ? alumnos.map(a => a.nombre).join(', ')
      : 'No disponible'

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: `El profesor argentino dictó las siguientes notas:
"${texto}"

Los alumnos del curso son: ${listaTexto}

Interpretá qué nota corresponde a cada alumno mencionado.
Si dice "ausente", "faltó", "no vino" → ausente: true, nota: null.
Hacé matching con la lista de alumnos aunque el nombre esté abreviado o con error de pronunciación.

Respondé SOLO en formato JSON:
{
  "evaluaciones": [
    {"alumno": "Apellido, Nombre", "alumno_id": null, "nota": 7, "ausente": false, "observacion": "", "duda": ""}
  ],
  "dudas_generales": []
}`
      }]
    })

    await logearUso(req.usuario.id, 'voz', response.usage)

    const texto2 = response.content[0].text
    const jsonMatch = texto2.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return res.status(422).json({ mensaje: 'No se pudo interpretar el texto' })

    const resultado = JSON.parse(jsonMatch[0])

    const notasConIds = resultado.evaluaciones.map(e => {
      const match = alumnos.find(a => a.nombre.toLowerCase() === e.alumno.toLowerCase())
      return { ...e, alumno_id: match?.id || null }
    })

    res.json({ notas: notasConIds, dudas: resultado.dudas_generales })
  } catch (err) {
    console.error('Error interpretando voz:', err)
    res.status(500).json({ mensaje: 'Error al interpretar el texto con IA' })
  }
}

module.exports = { interpretarFoto, interpretarVoz }
