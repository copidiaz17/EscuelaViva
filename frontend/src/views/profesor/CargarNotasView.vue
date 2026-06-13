<script setup>
import { ref, computed } from 'vue'
import StepSelector from '@/components/notas/StepSelector.vue'
import MetodoFoto from '@/components/notas/MetodoFoto.vue'
import MetodoVoz from '@/components/notas/MetodoVoz.vue'
import MetodoManual from '@/components/notas/MetodoManual.vue'
import ConfirmacionNotas from '@/components/notas/ConfirmacionNotas.vue'

// Paso actual: 'selector' | 'metodo' | 'confirmacion'
const paso = ref('selector')
const metodo = ref(null) // 'foto' | 'voz' | 'manual'
const evaluacion = ref(null)
const notasPropuestas = ref([])

// Datos del contexto seleccionado (curso, materia, evaluación)
const contexto = ref(null)

function onContextoEvaluacion(data) {
  contexto.value = data
  paso.value = 'metodo'
}

function onMetodoElegido(m) {
  metodo.value = m
}

function onNotasInterpretadas(notas) {
  notasPropuestas.value = notas
  paso.value = 'confirmacion'
}

function onGuardado() {
  paso.value = 'selector'
  metodo.value = null
  contexto.value = null
  notasPropuestas.value = []
}

function volver() {
  if (paso.value === 'confirmacion') {
    paso.value = 'metodo'
  } else {
    paso.value = 'selector'
    metodo.value = null
    contexto.value = null
  }
}
</script>

<template>
  <div class="p-4 md:p-6 max-w-2xl mx-auto">
    <div class="flex items-center gap-3 mb-6">
      <button
        v-if="paso !== 'selector'"
        @click="volver"
        class="text-gray-500 hover:text-gray-700 transition-colors"
      >
        ← Volver
      </button>
      <div>
        <h1 class="text-xl font-bold text-gray-900">Cargar Notas</h1>
        <p class="text-sm text-gray-500">
          <span v-if="paso === 'selector'">Seleccioná el curso, materia y evaluación</span>
          <span v-else-if="paso === 'metodo'">
            {{ contexto?.curso }} · {{ contexto?.materia }} · {{ contexto?.evaluacion }}
          </span>
          <span v-else>Confirmá las notas antes de guardar</span>
        </p>
      </div>
    </div>

    <!-- Paso 1: Selector de contexto + evaluación -->
    <StepSelector
      v-if="paso === 'selector'"
      @continuar="onContextoEvaluacion"
    />

    <!-- Paso 2: Elegir método y cargar -->
    <div v-else-if="paso === 'metodo'" class="space-y-4">
      <!-- Tabs de métodos -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div class="grid grid-cols-3 border-b border-gray-200">
          <button
            v-for="m in ['foto', 'voz', 'manual']"
            :key="m"
            @click="onMetodoElegido(m)"
            :class="[
              'py-4 text-sm font-medium transition-colors border-b-2',
              metodo === m
                ? 'border-blue-600 text-blue-600 bg-blue-50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            ]"
          >
            <div class="text-xl mb-1">{{ { foto: '📷', voz: '🎤', manual: '✏️' }[m] }}</div>
            <div>{{ { foto: 'Por foto', voz: 'Por voz', manual: 'Manual' }[m] }}</div>
          </button>
        </div>

        <div class="p-4">
          <MetodoFoto
            v-if="metodo === 'foto'"
            :contexto="contexto"
            @notas-interpretadas="onNotasInterpretadas"
          />
          <MetodoVoz
            v-else-if="metodo === 'voz'"
            :contexto="contexto"
            @notas-interpretadas="onNotasInterpretadas"
          />
          <MetodoManual
            v-else-if="metodo === 'manual'"
            :contexto="contexto"
            @notas-interpretadas="onNotasInterpretadas"
          />
          <div v-else class="py-8 text-center text-gray-400">
            <div class="text-4xl mb-3">☝️</div>
            <p class="text-sm">Elegí cómo querés cargar las notas</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Paso 3: Confirmación -->
    <ConfirmacionNotas
      v-else-if="paso === 'confirmacion'"
      :notas="notasPropuestas"
      :contexto="contexto"
      @guardado="onGuardado"
      @editar="paso = 'metodo'"
    />
  </div>
</template>
