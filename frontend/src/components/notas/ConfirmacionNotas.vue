<script setup>
import { ref } from 'vue'
import api from '@/services/api'

const props = defineProps({
  notas: Array,
  contexto: Object
})
const emit = defineEmits(['guardado', 'editar'])

const notasEditables = ref(props.notas.map(n => ({ ...n })))
const guardando = ref(false)
const error = ref('')
const NOTAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

function toggleAusente(nota) {
  nota.ausente = !nota.ausente
  if (nota.ausente) nota.nota = null
}

async function guardar() {
  guardando.value = true
  error.value = ''
  try {
    await api.post('/profesor/guardar-notas', {
      cursoId: props.contexto.cursoId,
      materiaId: props.contexto.materiaId,
      tipo: props.contexto.tipo,
      descripcion: props.contexto.descripcion,
      fecha: props.contexto.fecha,
      notas: notasEditables.value
    })
    emit('guardado')
  } catch (e) {
    error.value = e.response?.data?.mensaje || 'Error al guardar las notas'
  } finally {
    guardando.value = false
  }
}

function colorNota(n) {
  if (!n) return 'text-gray-400'
  if (n >= 7) return 'text-green-600 font-bold'
  if (n >= 4) return 'text-yellow-600 font-bold'
  return 'text-red-600 font-bold'
}
</script>

<template>
  <div class="space-y-4">
    <div class="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
      <strong>⚠️ Revisá antes de guardar.</strong> Corregí cualquier error que haya cometido la IA.
      Una vez guardado, el sistema notificará a los padres.
    </div>

    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div class="px-4 py-3 border-b border-gray-100 bg-gray-50 text-xs text-gray-500 font-medium">
        {{ contexto.curso }} · {{ contexto.materia }} · {{ contexto.evaluacion }}
      </div>

      <div class="divide-y divide-gray-100 max-h-96 overflow-y-auto">
        <div
          v-for="nota in notasEditables"
          :key="nota.alumno_id"
          :class="['px-4 py-3', nota.ausente && 'bg-red-50']"
        >
          <div class="flex items-center gap-3">
            <span class="text-sm font-medium flex-1" :class="nota.ausente && 'text-red-400'">
              {{ nota.alumno }}
            </span>

            <!-- Estado ausente -->
            <button
              @click="toggleAusente(nota)"
              :class="[
                'text-xs px-2 py-1 rounded-full font-medium transition-colors shrink-0',
                nota.ausente
                  ? 'bg-red-100 text-red-600'
                  : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
              ]"
            >
              {{ nota.ausente ? 'Ausente' : 'A' }}
            </button>

            <!-- Nota -->
            <div v-if="!nota.ausente" class="flex gap-1 flex-wrap justify-end">
              <button
                v-for="n in NOTAS"
                :key="n"
                @click="nota.nota = n"
                :class="[
                  'w-7 h-7 rounded text-xs font-bold transition-colors',
                  nota.nota === n
                    ? n >= 7 ? 'bg-green-500 text-white' : n >= 4 ? 'bg-yellow-500 text-white' : 'bg-red-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                ]"
              >
                {{ n }}
              </button>
            </div>

            <span v-else class="text-red-400 text-sm">—</span>
          </div>

          <!-- Observación -->
          <div v-if="!nota.ausente" class="mt-2">
            <input
              v-model="nota.observacion"
              type="text"
              placeholder="Observación (opcional)"
              class="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <!-- Duda de la IA -->
          <div v-if="nota.duda" class="mt-1 text-xs text-orange-600 flex items-center gap-1">
            <span>⚠️</span> {{ nota.duda }}
          </div>
        </div>
      </div>
    </div>

    <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
      {{ error }}
    </div>

    <div class="flex gap-3">
      <button
        @click="emit('editar')"
        class="flex-1 border border-gray-300 text-gray-700 rounded-lg py-3 font-medium hover:bg-gray-50 transition-colors"
      >
        Editar método
      </button>
      <button
        @click="guardar"
        :disabled="guardando"
        class="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-bold rounded-lg py-3 transition-colors"
      >
        {{ guardando ? 'Guardando...' : '✅ Guardar notas' }}
      </button>
    </div>
  </div>
</template>
