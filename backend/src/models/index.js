const sequelize = require('../config/database')
const { DataTypes } = require('sequelize')

const Usuario = sequelize.define('Usuario', {
  colegio_id: DataTypes.INTEGER,
  nombre: DataTypes.STRING,
  apellido: DataTypes.STRING,
  email: { type: DataTypes.STRING, unique: true },
  password_hash: DataTypes.STRING,
  rol: DataTypes.ENUM('admin', 'profesor', 'padre', 'alumno'),
  activo: { type: DataTypes.BOOLEAN, defaultValue: true }
}, { tableName: 'usuarios', timestamps: true })

const Colegio = sequelize.define('Colegio', {
  nombre: DataTypes.STRING,
  direccion: DataTypes.STRING,
  telefono: DataTypes.STRING,
  email: DataTypes.STRING
}, { tableName: 'colegios', timestamps: true })

const CicloLectivo = sequelize.define('CicloLectivo', {
  colegio_id: DataTypes.INTEGER,
  anio: DataTypes.INTEGER,
  fecha_inicio: DataTypes.DATEONLY,
  fecha_fin: DataTypes.DATEONLY,
  activo: { type: DataTypes.BOOLEAN, defaultValue: false }
}, { tableName: 'ciclos_lectivos', timestamps: true })

const Curso = sequelize.define('Curso', {
  colegio_id: DataTypes.INTEGER,
  ciclo_lectivo_id: DataTypes.INTEGER,
  nombre: DataTypes.STRING,
  orden: DataTypes.INTEGER
}, { tableName: 'cursos', timestamps: true })

const Division = sequelize.define('Division', {
  curso_id: DataTypes.INTEGER,
  nombre: DataTypes.STRING
}, { tableName: 'divisiones', timestamps: true })

const Materia = sequelize.define('Materia', {
  colegio_id: DataTypes.INTEGER,
  nombre: DataTypes.STRING,
  area: DataTypes.STRING
}, { tableName: 'materias', timestamps: true })

const ProfesorMateria = sequelize.define('ProfesorMateria', {
  usuario_id: DataTypes.INTEGER,
  materia_id: DataTypes.INTEGER,
  division_id: DataTypes.INTEGER,
  ciclo_lectivo_id: DataTypes.INTEGER
}, { tableName: 'profesores_materias', timestamps: true })

const Alumno = sequelize.define('Alumno', {
  usuario_id: DataTypes.INTEGER,
  division_id: DataTypes.INTEGER,
  ciclo_lectivo_id: DataTypes.INTEGER,
  numero_legajo: DataTypes.STRING
}, { tableName: 'alumnos', timestamps: true })

const PadreAlumno = sequelize.define('PadreAlumno', {
  usuario_id: DataTypes.INTEGER,
  alumno_id: DataTypes.INTEGER,
  relacion: DataTypes.ENUM('padre', 'madre', 'tutor'),
  codigo_acceso: { type: DataTypes.STRING, unique: true }
}, { tableName: 'padres_alumnos', timestamps: true })

const Evaluacion = sequelize.define('Evaluacion', {
  profesor_materia_id: DataTypes.INTEGER,
  tipo: DataTypes.ENUM('escrito', 'oral', 'tp', 'participacion', 'conceptual'),
  descripcion: DataTypes.STRING,
  fecha: DataTypes.DATEONLY
}, { tableName: 'evaluaciones', timestamps: true })

const Nota = sequelize.define('Nota', {
  evaluacion_id: DataTypes.INTEGER,
  alumno_id: DataTypes.INTEGER,
  valor: { type: DataTypes.TINYINT, allowNull: true },
  ausente: { type: DataTypes.BOOLEAN, defaultValue: false },
  observacion: DataTypes.TEXT
}, { tableName: 'notas', timestamps: true })

const Asistencia = sequelize.define('Asistencia', {
  alumno_id: DataTypes.INTEGER,
  division_id: DataTypes.INTEGER,
  fecha: DataTypes.DATEONLY,
  estado: DataTypes.ENUM('presente', 'ausente', 'tardanza', 'justificado')
}, { tableName: 'asistencias', timestamps: true })

const Alerta = sequelize.define('Alerta', {
  alumno_id: DataTypes.INTEGER,
  tipo: DataTypes.STRING,
  mensaje: DataTypes.TEXT,
  leida: { type: DataTypes.BOOLEAN, defaultValue: false }
}, { tableName: 'alertas', timestamps: true })

const LogIA = sequelize.define('LogIA', {
  usuario_id: DataTypes.INTEGER,
  tipo: DataTypes.ENUM('foto', 'voz', 'analisis'),
  prompt_tokens: DataTypes.INTEGER,
  completion_tokens: DataTypes.INTEGER,
  costo_estimado: DataTypes.DECIMAL(10, 6)
}, { tableName: 'logs_ia', timestamps: true })

// Asociaciones
Alumno.belongsTo(Usuario, { foreignKey: 'usuario_id' })
Alumno.belongsTo(Division, { foreignKey: 'division_id' })
Division.hasMany(Alumno, { foreignKey: 'division_id' })
Division.belongsTo(Curso, { foreignKey: 'curso_id' })
ProfesorMateria.belongsTo(Division, { foreignKey: 'division_id' })
ProfesorMateria.belongsTo(Materia, { foreignKey: 'materia_id' })
Evaluacion.belongsTo(ProfesorMateria, { foreignKey: 'profesor_materia_id' })
Nota.belongsTo(Evaluacion, { foreignKey: 'evaluacion_id' })
Nota.belongsTo(Alumno, { foreignKey: 'alumno_id' })

module.exports = {
  sequelize,
  Usuario, Colegio, CicloLectivo, Curso, Division, Materia,
  ProfesorMateria, Alumno, PadreAlumno, Evaluacion, Nota,
  Asistencia, Alerta, LogIA
}
