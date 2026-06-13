<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import SidebarAdmin from '@/components/layout/SidebarAdmin.vue'
import SidebarProfesor from '@/components/layout/SidebarProfesor.vue'
import SidebarPadre from '@/components/layout/SidebarPadre.vue'
import SidebarAlumno from '@/components/layout/SidebarAlumno.vue'

const auth = useAuthStore()
const router = useRouter()

const sidebar = computed(() => ({
  admin: SidebarAdmin,
  profesor: SidebarProfesor,
  padre: SidebarPadre,
  alumno: SidebarAlumno
}[auth.user?.rol]))

function logout() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <div class="flex h-screen bg-gray-100 overflow-hidden">
    <component :is="sidebar" @logout="logout" />
    <main class="flex-1 overflow-y-auto">
      <RouterView />
    </main>
  </div>
</template>
