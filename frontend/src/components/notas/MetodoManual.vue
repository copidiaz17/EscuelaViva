<script setup>
import { ref, onMounted } from 'vue'
import api from '@/services/api'

const props = defineProps({ contexto: Object })
const emit = defineEmits(['notas-interpretadas'])

const alumnos = ref([])
const loading = ref(true)

const NOTAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

onMounted(async () => {
  try {
    const { data } = await api.get(`/profesor/alumnos/${props.contexto.cursoId}`)
    alumnos.value = data.map(a => ({
      ...a,
      nota: null,
      ausente: false,
      observacion: ''
    }))
  } catch {
    // Mock para demo
    alumnos.value = [
      'Acosta, Valentina', 'Díaz, Mateo', 'Fernández, Lucía',
      'García, Santiago', 'González, Camila', 'Herrera, Joaquín',
      'López, Martina', 'Martínez, Tomás', 'Pérez, Agustina', 'Rodríguez, Franco',
      'Sánchez, Milagros', 'Torres, Ezequiel'
    ].map((nombre, i) => ({
      id: i + 1,
      nombre,
      nota: null,
      ausente: false,
      observacion: ''
    }))
  } finally {
    loading.value = false
  }
})

function toggleAusente(alumno) {
  alumno.ausente = !alumno.ausente
  if (alumno.ausente) alumno.nota = null
}

function continuar() {
  const notas = alumnos.value.map(a => ({
    alumno_id: a.id,
    alumno: a.nombre,
    nota: a.ausente ? null : a.nota,
    ausente: a.ausente,
    observacion: a.observacion
  }))
  emit('notas-interpretadas', notas)
}

const todosCompletos = () =>
  alumnos.value.every(a => a.ausente || a.nota !== null)
</script>

<template>
  <div class="space-y-4">
    <div v-if="loading" class="py-8 text-center text-gray-400">Cargando alumnos...</div>

    <template v-else>
      <div class="space-y-2 max-h-96 overflow-y-auto pr-1">
        <div
          v-for="alumno in alumnos"
          :key="alumno.id"
          :class="[
            'rounded-lg border p-3 transition-colors',
            alumno.ausente ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'
          ]"
        >
          <div class="flex items-center gap-2 mb-2">
            <span :class="['text-sm font-medium flex-1', alumno.ausente && 'text-red-500 line-through']">
              {{ alumno.nombre }}
            </span>
            <button
              @click="toggleAusente(alumno)"
              :class="[
                'text-xs px-2 py-1 rounded-full font-medium transition-colors',
                alumno.ausente
                  ? 'bg-red-100 text-red-600 hover:bg-red-200'
                  : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
              ]"
            >
              {{ alumno.ausente ? 'Ausente ✓' : 'Ausente' }}
            </button>
          </div>

          <div v-if="!alumno.ausente" class="space-y-2">
            <!-- Botones de nota -->
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="n in NOTAS"
                :key="n"
                @click="alumno.nota = n"
                :class="[
                  'w-8 h-8 rounded-lg text-sm font-bold transition-colors',
                  alumno.nota === n
                    ? n >= 7 ? 'bg-green-500 text-white' : n >= 4 ? 'bg-yellow-500 text-white' : 'bg-red-500 text-white'
                    : 'bg-white border border-gray-300 text-gray-700 hover:border-blue-400'
                ]"
              >
                {{ n }}
              </button>
            </div>

            <!-- Observación -->
            <input
              v-model="alumno.observacion"
              type="text"
              placeholder="Observación (opcional)"
              class="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
            />
          </div>
        </div>
      </div>

      <button
        @click="continuar"
        class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg px-4 py-3 transition-colors"
      >
        Ver resumen →
      </button>
    </template>
  </div>
</template>
