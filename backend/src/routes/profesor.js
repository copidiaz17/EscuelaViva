const router = require('express').Router()
const multer = require('multer')
const { autenticar, roles } = require('../middleware/auth')
const { interpretarFoto, interpretarVoz } = require('../controllers/ia.controller')
const { guardarNotas, getMisCursos, getMisMaterias, getAlumnosCurso } = require('../controllers/profesor.controller')

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } })

router.use(autenticar)
router.use(roles('admin', 'profesor'))

router.get('/mis-cursos', getMisCursos)
router.get('/mis-materias', getMisMaterias)
router.get('/alumnos/:cursoId', getAlumnosCurso)
router.post('/interpretar-foto', upload.single('foto'), interpretarFoto)
router.post('/interpretar-voz', interpretarVoz)
router.post('/guardar-notas', guardarNotas)

module.exports = router
