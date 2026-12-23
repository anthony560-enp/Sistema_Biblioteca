import { z } from 'zod'

export const anaquelSchema = z.object({
    codigo: z.string().trim().min(1, 'El código del anaquel es obligatorio'),
    descripcion: z.string().trim().min(1, 'La descripción es obligatoria')
})

export const crearNivelSchema = z.object({
    anaquel_id: z.number().int().positive('Selecciona un anaquel'),
    no_nivel: z.string().trim().min(1, 'El número o nombre del nivel es obligatorio')
})

export const actualizarNivelSchema = z.object({
    no_nivel: z.string().trim().min(1, 'El número o nombre del nivel es obligatorio')
})

export type CrearNivelFormValues = z.infer<typeof crearNivelSchema>

export type AnaquelFormValues = z.infer<typeof anaquelSchema>

export type ActualizarNivelFormValues = z.infer<typeof actualizarNivelSchema>