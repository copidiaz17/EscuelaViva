import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('ev_token') || null)
  const user = ref(JSON.parse(localStorage.getItem('ev_user') || 'null'))

  const isAuthenticated = computed(() => !!token.value)

  const defaultRoute = computed(() => {
    const routes = {
      admin: '/admin',
      profesor: '/profesor',
      padre: '/padre',
      alumno: '/alumno'
    }
    return routes[user.value?.rol] || '/login'
  })

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password })
    token.value = data.token
    user.value = data.user
    localStorage.setItem('ev_token', data.token)
    localStorage.setItem('ev_user', JSON.stringify(data.user))
    return data.user
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('ev_token')
    localStorage.removeItem('ev_user')
  }

  return { token, user, isAuthenticated, defaultRoute, login, logout }
})
