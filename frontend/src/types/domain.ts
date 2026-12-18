export const ROLES = ['administrador', 'encargado', 'lector'] as const
export type Rol = (typeof ROLES)[number]

export const ESTADOS_USUARIO = ['activo', 'inactivo'] as const
export type EstadoUsuario = (typeof ESTADOS_USUARIO)[number]

export const ESTADOS_FISICOS_EJEMPLAR = [
  'nuevo',
  'bueno',
  'regular',
  'deteriorado',
] as const
export type EstadoFisicoEjemplar = (typeof ESTADOS_FISICOS_EJEMPLAR)[number]

export const ESTADOS_SISTEMA_EJEMPLAR = [
  'disponible',
  'prestado',
  'en mantenimiento',
  'perdido',
  'dado de baja',
] as const
export type EstadoSistemaEjemplar = (typeof ESTADOS_SISTEMA_EJEMPLAR)[number]

export const ESTADOS_PRESTAMO = [
  'activo',
  'parcial',
  'vencido',
  'devuelto',
] as const
export type EstadoPrestamo = (typeof ESTADOS_PRESTAMO)[number]

export const CLAVES_CONFIGURACION = [
  'dia_prestamo',
  'max_libros_lector',
  'max_renovaciones',
] as const
export type ClaveConfiguracion = (typeof CLAVES_CONFIGURACION)[number]