import { api } from '../lib/api'
import type { EjemplarFormValues } from '../schemas/catalogo.schema'
import type { Ejemplar, EstadoSistema  } from '../types'

export const ejemplaresService = {
    async obtenerTodos(filtros?: { libro_id?: number; estado?: EstadoSistema }): Promise<Ejemplar[]> {
        const { data } = await api.get<Ejemplar[]>('/ejemplares', {
            params: filtros,
        })
        return data
    },

    async obtenerPorId(id: number): Promise<Ejemplar> {
        const { data } = await api.get<Ejemplar>(`/ejemplares/${id}`)
        return data
    },

    async crear(payload: EjemplarFormValues): Promise<Ejemplar> {
        const { data } = await api.post<Ejemplar>('/ejemplares', payload)
        return data
    },

    async actualizar(id: number, payload: EjemplarFormValues): Promise<Ejemplar> {
        const { data } = await api.put<Ejemplar>(`/ejemplares/${id}`, payload)
        return data
    },

    async eliminar(id: number): Promise<Ejemplar> {
        const { data } = await api.delete<Ejemplar>(`/ejemplares/${id}`)
        return data
    }
}