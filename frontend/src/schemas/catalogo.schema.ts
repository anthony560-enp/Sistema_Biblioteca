import { z } from 'zod'

export const libroSchema = z.object({
    titulo: z
    .string()
    .trim()
    .min(1, 'El título es obligatorio')
    .max(255, 'El máximo de caracteres son 255'),
    autores: z
    .string()
    .trim()
    .min(1, 'Ingrese al menos un autor')
    .max(255, 'El máximo de caracteres son 255'),
    categoria: z
    .string()
    .trim()
    .min(1, 'La categoría es obligatoria')
    .max(100, 'El máximo de caracteres son 100'),
    subtitulo: z.string().trim().max(255, 'Máximo 255 caracteres'),
    isbn_10: z.string().trim().max(20, 'Máximo 20 caracteres'),
    isbn_13: z.string().trim().max(20, 'Máximo 20 caracteres'),
    editorial: z.string().trim().max(150, 'Máximo 150 caracteres'),
    edicion: z.string().trim().max(50, 'Máximo 50 caracteres'),
    descripcion: z.string().trim().max(2000, 'Máximo 2000 caracteres'),
    anio_publicacion: z
        .number({ message: 'Ingresa un año válido' })
        .int('El año debe ser un número entero')
        .min(1000, 'El año parece demasiado antiguo')
        .max(new Date().getFullYear() + 1, 'El año no puede ser futuro')
        .nullable(),
    no_paginas: z
        .number({ message: 'Ingresa un número válido' })
        .int('Debe ser un número entero')
        .positive('Debe ser mayor a 0')
        .nullable(),
})

export type LibroFormValues = z.infer<typeof libroSchema>

export const libroFormSchema = libroSchema
.extend({
    sin_editorial: z.boolean(),
    sin_anio_publicacion: z.boolean()
})
.superRefine((data, ctx) => {
    if (!data.sin_editorial && data.editorial.trim().length === 0) {
        ctx.addIssue({
            code: 'custom',
            path: ['editorial'],
            message: 'La editorial es obligatoria o marca "No disponible"'
        })
    }
    if (!data.sin_anio_publicacion && data.anio_publicacion === null) {
        ctx.addIssue({
            code: 'custom',
            path: ['anio_publicacion'],
            message: 'El año de publicación es obligatorio o marca "No disponible"'
        })
    }
})

export type LibroFormInput = z.infer<typeof libroFormSchema>

export const ejemplarSchema = z.object({
    libro_id: z
    .number({ message: 'Selecciona un libro'})
    .int()
    .min(1, "Selecciona un libro"),
    estado_fisico: z.enum(['nuevo', 'bueno', 'regular', 'deteriorado']),
    nivel_id: z
    .number({ message: 'Selecciona una ubicación'})
    .int()
    .min(1, "Selecciona una ubicación"), 
})

export type EjemplarFormValues = z.infer<typeof ejemplarSchema>