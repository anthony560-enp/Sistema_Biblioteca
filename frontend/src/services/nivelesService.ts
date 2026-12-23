import { api } from '../lib/api'
import type { Nivel, CrearNivelPayload, ActualizarNivelPayload } from '../types'

type NivelSinAnaquel = Omit<Nivel, 'codigo_anaquel'>

export const nivelesService = {
    async obtenerTodos(): Promise<Nivel[]> {
        const { data } = await api.get<Nivel[]>('/niveles')
        return data
    },

    async crear(payload: CrearNivelPayload): Promise<NivelSinAnaquel> {
        const { data } = await api.post<NivelSinAnaquel>('/niveles', payload)
        return data
    },

    async actualizar(id: number, payload: ActualizarNivelPayload): Promise<NivelSinAnaquel> {
        const { data } = await api.put<NivelSinAnaquel>(`/niveles/${id}`, payload)
        return data
    },

    async eliminar (id: number): Promise<NivelSinAnaquel> {
        const { data } = await api.delete<NivelSinAnaquel>(`/niveles/${id}`)
        return data
    }
}