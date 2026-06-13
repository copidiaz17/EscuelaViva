<script setup>
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const emit = defineEmits(['logout'])
</script>

<template>
  <aside class="w-64 bg-purple-700 text-white flex flex-col shrink-0">
    <div class="p-5 border-b border-purple-600">
      <div class="text-xl font-bold">🏫 EscuelaViva</div>
      <div class="text-purple-200 text-sm mt-1">Mi Portal</div>
    </div>

    <div class="p-3 border-b border-purple-600">
      <div class="text-sm font-medium">{{ auth.user?.nombre }} {{ auth.user?.apellido }}</div>
    </div>

    <nav class="flex-1 p-3 space-y-1">
      <RouterLink
        to="/alumno"
        class="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors hover:bg-purple-600"
        active-class="bg-purple-800"
      >
        <span>📚</span> Mis notas
      </RouterLink>
    </nav>

    <div class="p-3 border-t border-purple-600">
      <button
        @click="emit('logout')"
        class="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-purple-200 hover:bg-purple-600 transition-colors"
      >
        <span>🚪</span> Cerrar sesión
      </button>
    </div>
  </aside>
</template>
