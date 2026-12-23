import { api } from '../lib/api'
import type { Anaquel, AnaquelPayload } from '../types'

export const anaquelesService = {
    async obtenerTodos(): Promise<Anaquel[]> {
        const { data } = await api.get<Anaquel[]>('/anaqueles')
        return data
    },

    async crear(payload: AnaquelPayload): Promise<Anaquel> {
        const { data } = await api.post<Anaquel>('/anaqueles', payload)
        return data
    },

    async actualizar(id: number, payload: AnaquelPayload): Promise<Anaquel> {
        const { data } = await api.put<Anaquel>(`/anaqueles/${id}`, payload)
        return data
    },
}