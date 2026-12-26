export type EstadoFisico = 'nuevo' | 'bueno' | 'regular' | 'deteriorado'
export type EstadoSistema = 'disponible' | 'prestado' | 'dado de baja' | 'perdido' | 'en mantenimiento'

export interface Libro {
    id_libro: number
    titulo: string
    isbn_10: string | null
    isbn_13: string | null
    subtitulo: string | null
    autores: string
    categoria: string
    descripcion: string | null
    anio_publicacion: number | null
    editorial: string | null
    no_paginas: number | null
    edicion: string | null
}

export interface Ejemplar {
    id_ejemplar: number
    codigo_inventario: string
    libro_id: number
    titulo_libro: string
    estado_fisico: EstadoFisico
    estado_sistema: EstadoSistema
    id_anaquel: number
    codigo_anaquel: string
    nivel_id: number
    no_nivel: string
}