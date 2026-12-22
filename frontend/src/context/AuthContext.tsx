import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { queryClient } from '../lib/queryClient'
import { authStorage } from '../lib/storage'
import { authService } from '../services/authService'
import type { LoginRequest, LoginResponse, UsuarioPerfil } from '../types'

interface AuthContextValue {
  usuario: UsuarioPerfil | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (payload: LoginRequest) => Promise<LoginResponse>
  logout: () => void
  refreshPerfil: () => Promise<void>
  setUsuarioLocal: (usuario: UsuarioPerfil) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioPerfil | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refreshPerfil = useCallback(async () => {
    const perfil = await authService.obtenerPerfil()
    setUsuario(perfil)
  }, [])

  useEffect(() => {
    const inicializarSesion = async () => {
      const token = authStorage.getToken()
      if (!token) {
        setIsLoading(false)
        return
      }

      try {
        await refreshPerfil()
      } catch {
        authStorage.clearToken()
        setUsuario(null)
      } finally {
        setIsLoading(false)
      }
    }

    void inicializarSesion()
  }, [refreshPerfil])

  const login = useCallback(async (payload: LoginRequest) => {
    const data = await authService.login(payload)
    authStorage.setToken(data.token)
    setUsuario(data.usuario)
    return data
  }, [])

  const logout = useCallback(() => {
    authStorage.clearToken()
    setUsuario(null)
    queryClient.clear()
  }, [])

  const setUsuarioLocal = useCallback((nuevoPerfil: UsuarioPerfil) => {
    setUsuario(nuevoPerfil)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        usuario,
        isAuthenticated: Boolean(usuario),
        isLoading,
        login,
        logout,
        refreshPerfil,
        setUsuarioLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider')
  }
  return context
}