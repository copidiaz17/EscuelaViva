<script setup>
import { ref } from 'vue'
import api from '@/services/api'

const props = defineProps({ contexto: Object })
const emit = defineEmits(['notas-interpretadas'])

const grabando = ref(false)
const transcripcion = ref('')
const procesando = ref(false)
const error = ref('')
let recognition = null

function iniciarGrabacion() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!SpeechRecognition) {
    error.value = 'Tu navegador no soporta reconocimiento de voz. Usá Chrome o Safari.'
    return
  }

  recognition = new SpeechRecognition()
  recognition.lang = 'es-AR'
  recognition.continuous = true
  recognition.interimResults = true

  recognition.onresult = (e) => {
    let texto = ''
    for (let i = 0; i < e.results.length; i++) {
      texto += e.results[i][0].transcript
    }
    transcripcion.value = texto
  }

  recognition.onerror = (e) => {
    error.value = 'Error en el micrófono: ' + e.error
    grabando.value = false
  }

  recognition.onend = () => {
    grabando.value = false
  }

  recognition.start()
  grabando.value = true
  error.value = ''
}

function detenerGrabacion() {
  recognition?.stop()
  grabando.value = false
}

async function interpretarVoz() {
  if (!transcripcion.value.trim()) return
  procesando.value = true
  error.value = ''

  try {
    const { data } = await api.post('/profesor/interpretar-voz', {
      texto: transcripcion.value,
      cursoId: props.contexto.cursoId,
      materiaId: props.contexto.materiaId
    })
    emit('notas-interpretadas', data.notas)
  } catch (e) {
    error.value = e.response?.data?.mensaje || 'Error al interpretar las notas'
  } finally {
    procesando.value = false
  }
}

function limpiar() {
  transcripcion.value = ''
  error.value = ''
}
</script>

<template>
  <div class="space-y-4">
    <!-- Botón de grabación -->
    <div class="text-center py-4">
      <button
        @click="grabando ? detenerGrabacion() : iniciarGrabacion()"
        :class="[
          'w-24 h-24 rounded-full text-white text-4xl transition-all shadow-lg',
          grabando
            ? 'bg-red-500 hover:bg-red-600 animate-pulse scale-110'
            : 'bg-blue-600 hover:bg-blue-700'
        ]"
      >
        {{ grabando ? '⏹' : '🎤' }}
      </button>
      <p class="text-sm text-gray-500 mt-3">
        {{ grabando ? 'Grabando... tocá para detener' : 'Tocá para hablar' }}
      </p>
    </div>

    <div class="bg-blue-50 rounded-lg p-3 text-xs text-blue-600">
      💡 <strong>Ejemplo:</strong> "López 7, Martínez 9, Gómez ausente, Rodríguez 8 muy bien"
    </div>

    <!-- Transcripción -->
    <div v-if="transcripcion" class="space-y-3">
      <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div class="text-xs text-gray-500 mb-2 font-medium">Lo que escuché:</div>
        <p class="text-sm text-gray-800 italic">"{{ transcripcion }}"</p>
      </div>

      <div class="flex gap-2">
        <button
          @click="limpiar"
          class="flex-1 border border-gray-300 text-gray-600 rounded-lg py-2.5 text-sm hover:bg-gray-50 transition-colors"
        >
          Borrar y repetir
        </button>
        <button
          @click="interpretarVoz"
          :disabled="procesando"
          class="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg py-2.5 text-sm transition-colors flex items-center justify-center gap-1"
        >
          <span v-if="procesando" class="animate-spin">⟳</span>
          {{ procesando ? 'Interpretando...' : '✨ Interpretar' }}
        </button>
      </div>
    </div>

    <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
      {{ error }}
    </div>
  </div>
</template>
