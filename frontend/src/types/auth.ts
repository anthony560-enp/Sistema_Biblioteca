import type { EstadoUsuario, Rol } from './domain'

export interface UsuarioPerfil {
  id_usuario: number
  nombre_usuario: string
  matricula: string | null
  nombre: string
  ap_paterno: string
  ap_materno: string | null
  correo: string
  telefono: string | null
  rol: Rol
  estado: EstadoUsuario
  cambiar_clave: boolean
}

export interface LoginRequest {
  identificador: string
  clave: string
}

export interface LoginResponse {
  mensaje: string
  token: string
  usuario: UsuarioPerfil
}

export interface ActualizarPerfilRequest {
  nombre_usuario: string
  correo: string
  telefono?: string | null
}

export interface CambiarClaveRequest {
  clave_actual: string
  clave_nueva: string
}

export interface OlvideClaveRequest {
  correo: string
}

export interface RestablecerClaveRequest {
  token: string
  clave_nueva: string
}