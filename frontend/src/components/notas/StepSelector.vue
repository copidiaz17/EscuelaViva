<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '@/services/api'

const emit = defineEmits(['continuar'])

const cursos = ref([])
const materias = ref([])
const loading = ref(true)

const cursoId = ref('')
const materiaId = ref('')
const tipoEvaluacion = ref('escrito')
const descripcion = ref('')
const fecha = ref(new Date().toISOString().split('T')[0])

const tiposEvaluacion = [
  { value: 'escrito', label: 'Escrito' },
  { value: 'oral', label: 'Oral' },
  { value: 'tp', label: 'Trabajo Práctico' },
  { value: 'participacion', label: 'Participación' },
  { value: 'conceptual', label: 'Conceptual' },
]

const cursoSeleccionado = computed(() => cursos.value.find(c => c.id == cursoId.value))
const materiaSeleccionada = computed(() => materias.value.find(m => m.id == materiaId.value))

const puedeContinar = computed(() =>
  cursoId.value && materiaId.value && tipoEvaluacion.value && fecha.value
)

onMounted(async () => {
  try {
    const [{ data: c }, { data: m }] = await Promise.all([
      api.get('/profesor/mis-cursos'),
      api.get('/profesor/mis-materias')
    ])
    cursos.value = c
    materias.value = m
  } catch {
    // fallback a mock para demo
    cursos.value = [
      { id: 1, nombre: '3er Año', division: 'A' },
      { id: 2, nombre: '3er Año', division: 'B' },
      { id: 3, nombre: '4to Año', division: 'A' },
    ]
    materias.value = [
      { id: 1, nombre: 'Matemáticas' },
      { id: 2, nombre: 'Lengua y Literatura' },
      { id: 3, nombre: 'Historia' },
    ]
  } finally {
    loading.value = false
  }
})

function continuar() {
  if (!puedeContinar.value) return
  emit('continuar', {
    cursoId: cursoId.value,
    materiaId: materiaId.value,
    curso: `${cursoSeleccionado.value?.nombre} ${cursoSeleccionado.value?.division}`,
    materia: materiaSeleccionada.value?.nombre,
    evaluacion: `${tiposEvaluacion.find(t => t.value === tipoEvaluacion.value)?.label} - ${fecha.value}`,
    tipo: tipoEvaluacion.value,
    descripcion: descripcion.value,
    fecha: fecha.value
  })
}
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-5 space-y-4">
    <div v-if="loading" class="py-8 text-center text-gray-400">Cargando...</div>

    <template v-else>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Curso</label>
        <select
          v-model="cursoId"
          class="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Seleccioná un curso</option>
          <option v-for="c in cursos" :key="c.id" :value="c.id">
            {{ c.nombre }} {{ c.division }}
          </option>
        </select>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Materia</label>
        <select
          v-model="materiaId"
          class="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Seleccioná una materia</option>
          <option v-for="m in materias" :key="m.id" :value="m.id">
            {{ m.nombre }}
          </option>
        </select>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Tipo de evaluación</label>
          <select
            v-model="tipoEvaluacion"
            class="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option v-for="t in tiposEvaluacion" :key="t.value" :value="t.value">
              {{ t.label }}
            </option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
          <input
            v-model="fecha"
            type="date"
            class="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Descripción <span class="text-gray-400 font-normal">(opcional)</span>
        </label>
        <input
          v-model="descripcion"
          type="text"
          placeholder="Ej: Unidad 3 - Ecuaciones"
          class="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <button
        @click="continuar"
        :disabled="!puedeContinar"
        class="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-lg px-4 py-3 transition-colors"
      >
        Continuar →
      </button>
    </template>
  </div>
</template>
