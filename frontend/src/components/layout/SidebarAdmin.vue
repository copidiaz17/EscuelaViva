<script setup>
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const emit = defineEmits(['logout'])

const nav = [
  { label: 'Dashboard', icon: '📊', to: '/admin' },
  { label: 'Cursos', icon: '🏫', to: '/admin/cursos' },
  { label: 'Profesores', icon: '👨‍🏫', to: '/admin/profesores' },
  { label: 'Alumnos', icon: '👥', to: '/admin/alumnos' },
]
</script>

<template>
  <aside class="w-64 bg-gray-800 text-white flex flex-col shrink-0">
    <div class="p-5 border-b border-gray-700">
      <div class="text-xl font-bold">🏫 EscuelaViva</div>
      <div class="text-gray-400 text-sm mt-1">Dirección</div>
    </div>

    <div class="p-3 border-b border-gray-700">
      <div class="text-sm font-medium">{{ auth.user?.nombre }} {{ auth.user?.apellido }}</div>
      <div class="text-gray-400 text-xs">{{ auth.user?.email }}</div>
    </div>

    <nav class="flex-1 p-3 space-y-1">
      <RouterLink
        v-for="item in nav"
        :key="item.to"
        :to="item.to"
        class="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors hover:bg-gray-700"
        active-class="bg-gray-900"
      >
        <span>{{ item.icon }}</span>
        {{ item.label }}
      </RouterLink>
    </nav>

    <div class="p-3 border-t border-gray-700">
      <button
        @click="emit('logout')"
        class="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-gray-400 hover:bg-gray-700 transition-colors"
      >
        <span>🚪</span> Cerrar sesión
      </button>
    </div>
  </aside>
</template>
