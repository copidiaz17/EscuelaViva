const bcrypt = require('bcryptjs')
const { v4: uuidv4 } = require('uuid')
const {
  sequelize, Usuario, Colegio, CicloLectivo, Curso, Division,
  Materia, ProfesorMateria, Alumno, PadreAlumno
} = require('../models')

async function seed() {
  console.log('🌱 Insertando datos de demo...')

  // Colegio
  const [colegio] = await Colegio.findOrCreate({
    where: { nombre: 'Instituto Privado San Martín' },
    defaults: {
      nombre: 'Instituto Privado San Martín',
      direccion: 'Av. Belgrano 1234, Santiago del Estero',
      telefono: '0385-4xxxxxx',
      email: 'contacto@sanmartin.edu.ar'
    }
  })

  // Ciclo lectivo
  const [ciclo] = await CicloLectivo.findOrCreate({
    where: { colegio_id: colegio.id, anio: 2026 },
    defaults: { colegio_id: colegio.id, anio: 2026, fecha_inicio: '2026-03-01', fecha_fin: '2026-12-20', activo: true }
  })

  // Cursos
  const [curso3] = await Curso.findOrCreate({
    where: { colegio_id: colegio.id, ciclo_lectivo_id: ciclo.id, nombre: '3er Año' },
    defaults: { colegio_id: colegio.id, ciclo_lectivo_id: ciclo.id, nombre: '3er Año', orden: 3 }
  })
  const [curso4] = await Curso.findOrCreate({
    where: { colegio_id: colegio.id, ciclo_lectivo_id: ciclo.id, nombre: '4to Año' },
    defaults: { colegio_id: colegio.id, ciclo_lectivo_id: ciclo.id, nombre: '4to Año', orden: 4 }
  })

  // Divisiones
  const [div3A] = await Division.findOrCreate({ where: { curso_id: curso3.id, nombre: 'A' } })
  const [div3B] = await Division.findOrCreate({ where: { curso_id: curso3.id, nombre: 'B' } })
  const [div4A] = await Division.findOrCreate({ where: { curso_id: curso4.id, nombre: 'A' } })

  // Materias
  const materiasDatos = ['Matemáticas', 'Lengua y Literatura', 'Historia', 'Biología', 'Inglés']
  const materias = []
  for (const nombre of materiasDatos) {
    const [m] = await Materia.findOrCreate({ where: { colegio_id: colegio.id, nombre } })
    materias.push(m)
  }

  // Admin
  const hash = await bcrypt.hash('admin123', 10)
  await Usuario.findOrCreate({
    where: { email: 'admin@sanmartin.edu.ar' },
    defaults: {
      colegio_id: colegio.id,
      nombre: 'Directora',
      apellido: 'García',
      email: 'admin@sanmartin.edu.ar',
      password_hash: hash,
      rol: 'admin'
    }
  })

  // Profesor
  const hashProfe = await bcrypt.hash('profe123', 10)
  const [profe] = await Usuario.findOrCreate({
    where: { email: 'matematicas@sanmartin.edu.ar' },
    defaults: {
      colegio_id: colegio.id,
      nombre: 'Roberto',
      apellido: 'Fernández',
      email: 'matematicas@sanmartin.edu.ar',
      password_hash: hashProfe,
      rol: 'profesor'
    }
  })

  // Asignar profesor a Matemáticas en 3A y 3B
  const mat = materias.find(m => m.nombre === 'Matemáticas')
  await ProfesorMateria.findOrCreate({
    where: { usuario_id: profe.id, materia_id: mat.id, division_id: div3A.id },
    defaults: { usuario_id: profe.id, materia_id: mat.id, division_id: div3A.id, ciclo_lectivo_id: ciclo.id }
  })
  await ProfesorMateria.findOrCreate({
    where: { usuario_id: profe.id, materia_id: mat.id, division_id: div3B.id },
    defaults: { usuario_id: profe.id, materia_id: mat.id, division_id: div3B.id, ciclo_lectivo_id: ciclo.id }
  })

  // Alumnos 3A
  const alumnosNombres = [
    ['Acosta', 'Valentina'], ['Díaz', 'Mateo'], ['Fernández', 'Lucía'],
    ['García', 'Santiago'], ['González', 'Camila'], ['Herrera', 'Joaquín'],
    ['López', 'Martina'], ['Martínez', 'Tomás'], ['Pérez', 'Agustina'],
    ['Rodríguez', 'Franco'], ['Sánchez', 'Milagros'], ['Torres', 'Ezequiel']
  ]

  const hashAl = await bcrypt.hash('alumno123', 10)
  for (const [apellido, nombre] of alumnosNombres) {
    const email = `${nombre.toLowerCase()}.${apellido.toLowerCase()}@sanmartin.edu.ar`
    const [usuarioAl] = await Usuario.findOrCreate({
      where: { email },
      defaults: { colegio_id: colegio.id, nombre, apellido, email, password_hash: hashAl, rol: 'alumno' }
    })
    await Alumno.findOrCreate({
      where: { usuario_id: usuarioAl.id, division_id: div3A.id },
      defaults: { usuario_id: usuarioAl.id, division_id: div3A.id, ciclo_lectivo_id: ciclo.id }
    })
  }

  // Padre demo
  const hashPadre = await bcrypt.hash('padre123', 10)
  const [padre] = await Usuario.findOrCreate({
    where: { email: 'padre.acosta@gmail.com' },
    defaults: {
      colegio_id: colegio.id,
      nombre: 'Carlos',
      apellido: 'Acosta',
      email: 'padre.acosta@gmail.com',
      password_hash: hashPadre,
      rol: 'padre'
    }
  })

  const alumnaAcosta = await Alumno.findOne({
    include: [{ model: Usuario, where: { apellido: 'Acosta' } }]
  })

  if (alumnaAcosta) {
    await PadreAlumno.findOrCreate({
      where: { usuario_id: padre.id, alumno_id: alumnaAcosta.id },
      defaults: {
        usuario_id: padre.id,
        alumno_id: alumnaAcosta.id,
        relacion: 'padre',
        codigo_acceso: uuidv4().slice(0, 8).toUpperCase()
      }
    })
  }

  console.log('✅ Demo insertado correctamente')
  console.log('')
  console.log('Usuarios de prueba:')
  console.log('  Admin:    admin@sanmartin.edu.ar / admin123')
  console.log('  Profesor: matematicas@sanmartin.edu.ar / profe123')
  console.log('  Padre:    padre.acosta@gmail.com / padre123')
  console.log('  Alumno:   valentina.acosta@sanmartin.edu.ar / alumno123')
}

module.exports = seed
