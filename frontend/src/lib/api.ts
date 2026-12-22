import axios from 'axios'
import type { ApiError } from '../types'
import { authStorage } from './storage'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = authStorage.getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = axios.isAxiosError(error) ? (error.config?.url ?? ''): ''
    const esErrorDeCredenciales = 
    requestUrl.includes('/auth/login') ||
    requestUrl.includes('/auth/cambiar-clave')

    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !esErrorDeCredenciales
    ) {
      authStorage.clearToken()

      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  },
)

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Ocurrió un error inesperado. Intenta nuevamente.',
): string {
  if (axios.isAxiosError<ApiError>(error)) {
    return error.response?.data?.mensaje || error.message || fallback
  }

  if (error instanceof Error) {
    return error.message
  }

  return fallback
}