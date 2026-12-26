import { api } from '../lib/api'
import type { LibroFormValues } from '../schemas/catalogo.schema'
import type { Libro } from '../types'

export const librosService = {
  async obtenerTodos(q?: string): Promise<Libro[]> {
    const { data } = await api.get<Libro[]>('/libros', {
      params: q?.trim() ? { q: q.trim() } : undefined,
    })
    return data
  },

  async obtenerPorId(id: number): Promise<Libro> {
    const { data } = await api.get<Libro>(`/libros/${id}`)
    return data
  },

  async crear(payload: LibroFormValues): Promise<Libro> {
    const { data } = await api.post<Libro>('/libros', payload)
    return data
  },

  async actualizar(id: number, payload: LibroFormValues): Promise<Libro> {
    const { data } = await api.put<Libro>(`/libros/${id}`, payload)
    return data
  },

  async eliminar(id: number): Promise<Libro> {
    const { data } = await api.delete<Libro>(`/libros/${id}`)
    return data
  },
}