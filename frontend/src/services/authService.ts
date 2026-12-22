import { api } from '../lib/api'
import type {
  ActualizarPerfilRequest,
  ApiMessageResponse,
  CambiarClaveRequest,
  LoginRequest,
  LoginResponse,
  OlvideClaveRequest,
  RestablecerClaveRequest,
  UsuarioPerfil,
} from '../types'

export const authService = {
  async login(payload: LoginRequest): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>('/auth/login', payload)
    return data
  },

  async obtenerPerfil(): Promise<UsuarioPerfil> {
    const { data } = await api.get<UsuarioPerfil>('/auth/perfil')
    return data
  },

  async actualizarPerfil(
    payload: ActualizarPerfilRequest,
  ): Promise<UsuarioPerfil> {
    const { data } = await api.patch<UsuarioPerfil>('/auth/perfil', payload)
    return data
  },

  async cambiarClave(
    payload: CambiarClaveRequest,
  ): Promise<ApiMessageResponse> {
    const { data } = await api.patch<ApiMessageResponse>(
      '/auth/cambiar-clave',
      payload,
    )
    return data
  },

  async olvideClave(payload: OlvideClaveRequest): Promise<ApiMessageResponse> {
    const { data } = await api.post<ApiMessageResponse>(
      '/auth/olvide-clave',
      payload,
    )
    return data
  },

  async restablecerClave(
    payload: RestablecerClaveRequest,
  ): Promise<ApiMessageResponse> {
    const { data } = await api.post<ApiMessageResponse>(
      '/auth/restablecer-clave',
      payload,
    )
    return data
  },
}