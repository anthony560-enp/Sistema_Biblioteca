import { z } from 'zod'

export const loginSchema = z.object({
  identificador: z
    .string()
    .trim()
    .min(1, 'Ingresa tu usuario o correo electrónico'),
  clave: z.string().min(1, 'Ingresa tu contraseña'),
})

export const actualizarPerfilSchema = z.object({
  nombre_usuario: z
    .string()
    .trim()
    .min(3, 'El nombre de usuario debe tener al menos 3 caracteres'),
  correo: z.string().trim().email('Ingresa un correo electrónico válido'),
  telefono: z.string().trim().optional().or(z.literal('')),
})

export const cambiarClaveSchema = z
  .object({
    clave_actual: z.string().min(1, 'Ingresa tu contraseña actual'),
    clave_nueva: z
      .string()
      .min(8, 'La nueva contraseña debe tener mínimo 8 caracteres'),
    confirmar_clave: z.string().min(1, 'Confirma tu nueva contraseña'),
  })
  .refine((data) => data.clave_nueva !== data.clave_actual, {
    message: 'La nueva contraseña debe ser diferente a la actual',
    path: ['clave_nueva'],
  })
  .refine((data) => data.clave_nueva === data.confirmar_clave, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmar_clave'],
  })

export const olvideClaveSchema = z.object({
  correo: z.string().trim().email('Ingresa un correo electrónico válido'),
})

export const restablecerClaveSchema = z
  .object({
    token: z.string().trim().min(1, 'El token es obligatorio'),
    clave_nueva: z
      .string()
      .min(8, 'La nueva contraseña debe tener mínimo 8 caracteres'),
    confirmar_clave: z.string().min(1, 'Confirma tu nueva contraseña'),
  })
  .refine((data) => data.clave_nueva === data.confirmar_clave, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmar_clave'],
  })

export type LoginFormValues = z.infer<typeof loginSchema>
export type ActualizarPerfilFormValues = z.infer<typeof actualizarPerfilSchema>
export type CambiarClaveFormValues = z.infer<typeof cambiarClaveSchema>
export type OlvideClaveFormValues = z.infer<typeof olvideClaveSchema>
export type RestablecerClaveFormValues = z.infer<typeof restablecerClaveSchema>