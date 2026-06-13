<script setup>
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const emit = defineEmits(['logout'])
</script>

<template>
  <aside class="w-64 bg-green-700 text-white flex flex-col shrink-0">
    <div class="p-5 border-b border-green-600">
      <div class="text-xl font-bold">🏫 EscuelaViva</div>
      <div class="text-green-200 text-sm mt-1">Portal de Padres</div>
    </div>

    <div class="p-3 border-b border-green-600">
      <div class="text-sm font-medium">{{ auth.user?.nombre }} {{ auth.user?.apellido }}</div>
    </div>

    <nav class="flex-1 p-3 space-y-1">
      <RouterLink
        to="/padre"
        class="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors hover:bg-green-600"
        active-class="bg-green-800"
      >
        <span>🏠</span> Mis hijos
      </RouterLink>
    </nav>

    <div class="p-3 border-t border-green-600">
      <button
        @click="emit('logout')"
        class="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-green-200 hover:bg-green-600 transition-colors"
      >
        <span>🚪</span> Cerrar sesión
      </button>
    </div>
  </aside>
</template>
