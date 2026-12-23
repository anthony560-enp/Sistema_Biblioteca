export interface Anaquel {
    id_anaquel: number
    codigo: string
    descripcion: string
}

export interface Nivel {
    id_nivel: number
    no_nivel: string
    anaquel_id: number
    codigo_anaquel: string
}

export interface AnaquelPayload {
    codigo: string
    descripcion: string
}

export interface CrearNivelPayload {
    anaquel_id: number
    no_nivel: string
}

export interface ActualizarNivelPayload {
    no_nivel: string
}

