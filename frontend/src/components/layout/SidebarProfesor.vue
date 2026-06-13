<script setup>
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const emit = defineEmits(['logout'])

const nav = [
  { label: 'Inicio', icon: '🏠', to: '/profesor' },
  { label: 'Cargar Notas', icon: '📝', to: '/profesor/cargar-notas' },
  { label: 'Asistencia', icon: '📋', to: '/profesor/asistencia' },
]
</script>

<template>
  <aside class="w-64 bg-blue-700 text-white flex flex-col shrink-0">
    <div class="p-5 border-b border-blue-600">
      <div class="text-xl font-bold">🏫 EscuelaViva</div>
      <div class="text-blue-200 text-sm mt-1">Profesor</div>
    </div>

    <div class="p-3 border-b border-blue-600">
      <div class="text-sm font-medium">{{ auth.user?.nombre }} {{ auth.user?.apellido }}</div>
      <div class="text-blue-300 text-xs">{{ auth.user?.email }}</div>
    </div>

    <nav class="flex-1 p-3 space-y-1">
      <RouterLink
        v-for="item in nav"
        :key="item.to"
        :to="item.to"
        class="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors hover:bg-blue-600"
        active-class="bg-blue-800"
      >
        <span>{{ item.icon }}</span>
        {{ item.label }}
      </RouterLink>
    </nav>

    <div class="p-3 border-t border-blue-600">
      <button
        @click="emit('logout')"
        class="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-blue-200 hover:bg-blue-600 transition-colors"
      >
        <span>🚪</span> Cerrar sesión
      </button>
    </div>
  </aside>
</template>
