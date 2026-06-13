import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { public: true }
  },
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    children: [
      // Admin
      {
        path: 'admin',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/DashboardView.vue'),
        meta: { roles: ['admin'] }
      },
      {
        path: 'admin/cursos',
        name: 'AdminCursos',
        component: () => import('@/views/admin/CursosView.vue'),
        meta: { roles: ['admin'] }
      },
      {
        path: 'admin/profesores',
        name: 'AdminProfesores',
        component: () => import('@/views/admin/ProfesoresView.vue'),
        meta: { roles: ['admin'] }
      },
      {
        path: 'admin/alumnos',
        name: 'AdminAlumnos',
        component: () => import('@/views/admin/AlumnosView.vue'),
        meta: { roles: ['admin'] }
      },
      // Profesor
      {
        path: 'profesor',
        name: 'ProfesorDashboard',
        component: () => import('@/views/profesor/DashboardView.vue'),
        meta: { roles: ['admin', 'profesor'] }
      },
      {
        path: 'profesor/cargar-notas',
        name: 'CargarNotas',
        component: () => import('@/views/profesor/CargarNotasView.vue'),
        meta: { roles: ['admin', 'profesor'] }
      },
      {
        path: 'profesor/asistencia',
        name: 'Asistencia',
        component: () => import('@/views/profesor/AsistenciaView.vue'),
        meta: { roles: ['admin', 'profesor'] }
      },
      // Padre
      {
        path: 'padre',
        name: 'PadreDashboard',
        component: () => import('@/views/padre/DashboardView.vue'),
        meta: { roles: ['padre'] }
      },
      // Alumno
      {
        path: 'alumno',
        name: 'AlumnoDashboard',
        component: () => import('@/views/alumno/DashboardView.vue'),
        meta: { roles: ['alumno'] }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  if (to.meta.public) return next()

  if (!auth.token) return next('/login')

  if (to.meta.roles && !to.meta.roles.includes(auth.user?.rol)) {
    return next(auth.defaultRoute)
  }

  next()
})

export default router
