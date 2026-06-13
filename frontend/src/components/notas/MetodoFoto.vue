<script setup>
import { ref } from 'vue'
import api from '@/services/api'

const props = defineProps({ contexto: Object })
const emit = defineEmits(['notas-interpretadas'])

const fotoPreview = ref(null)
const fotoFile = ref(null)
const procesando = ref(false)
const error = ref('')
const inputRef = ref(null)

function abrirCamara() {
  inputRef.value?.click()
}

function onFotoSeleccionada(e) {
  const file = e.target.files[0]
  if (!file) return
  fotoFile.value = file
  fotoPreview.value = URL.createObjectURL(file)
  error.value = ''
}

async function procesarFoto() {
  if (!fotoFile.value) return
  procesando.value = true
  error.value = ''

  try {
    const formData = new FormData()
    formData.append('foto', fotoFile.value)
    formData.append('cursoId', props.contexto.cursoId)
    formData.append('materiaId', props.contexto.materiaId)

    const { data } = await api.post('/profesor/interpretar-foto', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    emit('notas-interpretadas', data.notas)
  } catch (e) {
    error.value = e.response?.data?.mensaje || 'Error al procesar la foto'
  } finally {
    procesando.value = false
  }
}

function cambiarFoto() {
  fotoPreview.value = null
  fotoFile.value = null
  inputRef.value.value = ''
}
</script>

<template>
  <div class="space-y-4">
    <input
      ref="inputRef"
      type="file"
      accept="image/*"
      capture="environment"
      @change="onFotoSeleccionada"
      class="hidden"
    />

    <!-- Sin foto -->
    <div v-if="!fotoPreview">
      <button
        @click="abrirCamara"
        class="w-full border-2 border-dashed border-blue-300 rounded-xl py-10 flex flex-col items-center gap-3 text-blue-500 hover:bg-blue-50 transition-colors"
      >
        <span class="text-5xl">📷</span>
        <span class="font-medium">Sacar foto del cuaderno</span>
        <span class="text-sm text-gray-400">O tocá para seleccionar una imagen</span>
      </button>

      <div class="mt-3 bg-blue-50 rounded-lg p-3 text-xs text-blue-600">
        💡 <strong>Tip:</strong> Asegurate de que la foto esté bien iluminada y las notas sean legibles.
      </div>
    </div>

    <!-- Con foto -->
    <div v-else class="space-y-3">
      <div class="relative rounded-xl overflow-hidden border border-gray-200">
        <img :src="fotoPreview" alt="Foto del cuaderno" class="w-full object-contain max-h-64" />
        <button
          @click="cambiarFoto"
          class="absolute top-2 right-2 bg-white rounded-full p-1.5 shadow text-gray-500 hover:text-red-500 text-xs"
        >
          ✕
        </button>
      </div>

      <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
        {{ error }}
      </div>

      <button
        @click="procesarFoto"
        :disabled="procesando"
        class="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg px-4 py-3 transition-colors flex items-center justify-center gap-2"
      >
        <span v-if="procesando" class="animate-spin">⟳</span>
        {{ procesando ? 'Analizando con IA...' : '✨ Interpretar notas con IA' }}
      </button>
    </div>
  </div>
</template>
