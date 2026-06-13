const { Alumno, Division, Usuario, Evaluacion, Nota, ProfesorMateria } = require('../models')
const { Op } = require('sequelize')

async function getMisCursos(req, res) {
  try {
    const asignaciones = await ProfesorMateria.findAll({
      where: { usuario_id: req.usuario.id },
      include: [{ model: Division, attributes: ['id', 'nombre'] }]
    })

    const divisiones = [...new Map(
      asignaciones.map(a => [a.division_id, { id: a.Division.id, nombre: a.Division.nombre }])
    ).values()]

    res.json(divisiones.map(d => ({ id: d.id, nombre: 'Curso', division: d.nombre })))
  } catch (err) {
    console.error(err)
    res.status(500).json({ mensaje: 'Error al obtener cursos' })
  }
}

async function getMisMaterias(req, res) {
  try {
    const { Materia } = require('../models')
    const asignaciones = await ProfesorMateria.findAll({
      where: { usuario_id: req.usuario.id },
      include: [{ model: Materia, attributes: ['id', 'nombre'] }]
    })

    const materias = [...new Map(
      asignaciones.map(a => [a.materia_id, { id: a.Materia.id, nombre: a.Materia.nombre }])
    ).values()]

    res.json(materias)
  } catch (err) {
    console.error(err)
    res.status(500).json({ mensaje: 'Error al obtener materias' })
  }
}

async function getAlumnosCurso(req, res) {
  try {
    const alumnos = await Alumno.findAll({
      where: { division_id: req.params.cursoId },
      include: [{ model: Usuario, attributes: ['nombre', 'apellido'] }],
      order: [[Usuario, 'apellido', 'ASC']]
    })

    res.json(alumnos.map(a => ({
      id: a.id,
      nombre: `${a.Usuario.apellido}, ${a.Usuario.nombre}`
    })))
  } catch (err) {
    console.error(err)
    res.status(500).json({ mensaje: 'Error al obtener alumnos' })
  }
}

async function guardarNotas(req, res) {
  try {
    const { cursoId, materiaId, tipo, descripcion, fecha, notas } = req.body

    const asignacion = await ProfesorMateria.findOne({
      where: { usuario_id: req.usuario.id, materia_id: materiaId, division_id: cursoId }
    })

    if (!asignacion) {
      return res.status(403).json({ mensaje: 'No tenés asignación para este curso y materia' })
    }

    const evaluacion = await Evaluacion.create({
      profesor_materia_id: asignacion.id,
      tipo,
      descripcion: descripcion || null,
      fecha: fecha || new Date()
    })

    const registros = notas.map(n => ({
      evaluacion_id: evaluacion.id,
      alumno_id: n.alumno_id,
      valor: n.ausente ? null : n.nota,
      ausente: n.ausente || false,
      observacion: n.observacion || null
    }))

    await Nota.bulkCreate(registros)

    res.json({ mensaje: 'Notas guardadas correctamente', evaluacion_id: evaluacion.id })
  } catch (err) {
    console.error(err)
    res.status(500).json({ mensaje: 'Error al guardar las notas' })
  }
}

module.exports = { getMisCursos, getMisMaterias, getAlumnosCurso, guardarNotas }
