<script setup>
import { useAuthStore } from '@/stores/auth'
const auth = useAuthStore()
</script>

<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold text-gray-900 mb-2">
      Buen día, {{ auth.user?.nombre }} 👋
    </h1>
    <p class="text-gray-500 mb-6">Panel del Profesor</p>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
        <div class="text-3xl font-bold text-blue-600">36</div>
        <div class="text-sm text-gray-500 mt-1">Alumnos en mis cursos</div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
        <div class="text-3xl font-bold text-green-600">7.4</div>
        <div class="text-sm text-gray-500 mt-1">Promedio general</div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
        <div class="text-3xl font-bold text-red-500">3</div>
        <div class="text-sm text-gray-500 mt-1">Alumnos en riesgo</div>
      </div>
    </div>

    <RouterLink
      to="/profesor/cargar-notas"
      class="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-6 py-3 transition-colors"
    >
      📝 Cargar Notas
    </RouterLink>
  </div>
</template>
