import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Layers,
  LayoutGrid,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { useAuth } from '../../context/AuthContext'
import { getApiErrorMessage } from '../../lib/api'
import type {
  ActualizarNivelFormValues,
  AnaquelFormValues,
  CrearNivelFormValues,
} from '../../schemas/ubicacion.schema'
import { anaquelesService } from '../../services/anaquelesService'
import { nivelesService } from '../../services/nivelesService'
import type { Anaquel, Nivel } from '../../types'
import { AnaquelModal } from './AnaquelModal'
import { NivelModal } from './NivelModal'

export function AnaquelesPage() {
  const queryClient = useQueryClient()
  const { usuario } = useAuth()
  const esAdmin = usuario?.rol === 'administrador'

  // Filtros locales de la vista Maestro-Detalle
  const [anaquelFiltroId, setAnaquelFiltroId] = useState<number | null>(null)
  const [busqueda, setBusqueda] = useState('')

  // Estados de modales para Anaqueles
  const [modalAnaquelAbierto, setModalAnaquelAbierto] = useState(false)
  const [anaquelEditar, setAnaquelEditar] = useState<Anaquel | null>(null)

  // Estados de modales para Niveles
  const [modalNivelAbierto, setModalNivelAbierto] = useState(false)
  const [nivelEditar, setNivelEditar] = useState<Nivel | null>(null)
  const [nivelEliminar, setNivelEliminar] = useState<Nivel | null>(null)

  // 1. LECTURA (useQuery)
  const anaquelesQuery = useQuery({
    queryKey: ['anaqueles'],
    queryFn: anaquelesService.obtenerTodos,
  })

  const nivelesQuery = useQuery({
    queryKey: ['niveles'],
    queryFn: nivelesService.obtenerTodos,
  })

  // 2. ESCRITURA (useMutation)
  const crearAnaquelMutation = useMutation({
    mutationFn: (payload: AnaquelFormValues) => anaquelesService.crear(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anaqueles'] })
      toast.success('Anaquel creado correctamente')
      setModalAnaquelAbierto(false)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })

  const actualizarAnaquelMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: AnaquelFormValues }) =>
      anaquelesService.actualizar(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['anaqueles'] })
      queryClient.invalidateQueries({ queryKey: ['niveles'] })
      toast.success('Anaquel actualizado correctamente')
      setModalAnaquelAbierto(false)
      setAnaquelEditar(null)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })

  const crearNivelMutation = useMutation({
    mutationFn: (payload: CrearNivelFormValues) => nivelesService.crear(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['niveles'] })
      toast.success('Nivel creado correctamente')
      setModalNivelAbierto(false)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })

  const actualizarNivelMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number
      payload: ActualizarNivelFormValues
    }) => nivelesService.actualizar(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['niveles'] })
      toast.success('Nivel actualizado correctamente')
      setModalNivelAbierto(false)
      setNivelEditar(null)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })

  const eliminarNivelMutation = useMutation({
    mutationFn: ({ id }: { id: number }) => nivelesService.eliminar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['niveles'] })
      toast.success('Nivel eliminado correctamente')
      setNivelEliminar(null)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })

  // Manejadores de Anaqueles
  const abrirCrearAnaquel = () => {
    setAnaquelEditar(null)
    setModalAnaquelAbierto(true)
  }

  const abrirEditarAnaquel = (anaquel: Anaquel) => {
    setAnaquelEditar(anaquel)
    setModalAnaquelAbierto(true)
  }

  const handleGuardarAnaquel = async (values: AnaquelFormValues) => {
    if (anaquelEditar) {
      await actualizarAnaquelMutation.mutateAsync({
        id: anaquelEditar.id_anaquel,
        payload: values,
      })
    } else {
      await crearAnaquelMutation.mutateAsync(values)
    }
  }

  // Manejadores de Niveles
  const abrirCrearNivel = () => {
    setNivelEditar(null)
    setModalNivelAbierto(true)
  }

  const abrirEditarNivel = (nivel: Nivel) => {
    setNivelEditar(nivel)
    setModalNivelAbierto(true)
  }

  const handleCrearNivel = async (values: CrearNivelFormValues) => {
    await crearNivelMutation.mutateAsync(values)
  }

  const handleActualizarNivel = async (values: ActualizarNivelFormValues) => {
    if (!nivelEditar) return

    await actualizarNivelMutation.mutateAsync({
      id: nivelEditar.id_nivel,
      payload: values,
    })
  }

  // Derivación de datos para la vista
  const anaqueles = anaquelesQuery.data ?? []
  const niveles = nivelesQuery.data ?? []

  const anaquelesFiltrados = anaqueles.filter((anaquel) => {
    const termino = busqueda.trim().toLowerCase()
    if (!termino) return true
    return (
      anaquel.codigo.toLowerCase().includes(termino) ||
      anaquel.descripcion.toLowerCase().includes(termino)
    )
  })

  const nivelesDeAnaquel = (idAnaquel: number) =>
    niveles.filter((nivel) => nivel.anaquel_id === idAnaquel)

  const anaquelSeleccionado = anaqueles.find(
    (a) => a.id_anaquel === anaquelFiltroId,
  )

  const nivelesSeleccionados = anaquelSeleccionado
    ? nivelesDeAnaquel(anaquelSeleccionado.id_anaquel)
    : []

  return (
    <div className="space-y-6">
      {/* Encabezado limpio sin botones duplicados */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Anaqueles y Niveles
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Organiza las estanterías y repisas donde se resguardan los ejemplares
        </p>
      </div>

      {/* Layout Maestro-Detalle */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Panel Maestro (Izquierda): Directorio de Anaqueles + Opción A */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 space-y-3">
            {/* Fila 1: Título + botón compacto "+ Nuevo" */}
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Anaqueles ({anaqueles.length})
              </h2>
              <button
                type="button"
                onClick={abrirCrearAnaquel}
                className="inline-flex items-center gap-1 rounded-lg bg-violet-700 px-3 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-violet-800 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Nuevo</span>
              </button>
            </div>

            {/* Fila 2: Buscador */}
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por código o descripción..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none"
              />
              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Fila 3: Botón ancho "Ver todos los anaqueles" con contador */}
            <button
              type="button"
              onClick={() => setAnaquelFiltroId(null)}
              className={`w-full flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                anaquelFiltroId === null
                  ? 'border-violet-200 bg-violet-50 text-violet-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Ver todos los anaqueles</span>
              </span>
              <span
                className={
                  anaquelFiltroId === null
                    ? 'text-violet-600'
                    : 'text-slate-400'
                }
              >
                {anaqueles.length}
              </span>
            </button>
          </div>

          <div className="p-2.5 space-y-1.5 max-h-[calc(100vh-260px)] overflow-y-auto">
            {anaquelesQuery.isLoading && (
              <div className="p-6 flex items-center justify-center gap-2 text-sm text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
                <span>Cargando anaqueles...</span>
              </div>
            )}

            {anaquelesQuery.isError && (
              <div className="p-4 text-sm text-red-600">
                {getApiErrorMessage(anaquelesQuery.error)}
              </div>
            )}

            {!anaquelesQuery.isLoading &&
              !anaquelesQuery.isError &&
              anaquelesFiltrados.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-500">
                  {busqueda
                    ? 'No se encontraron anaqueles con esa búsqueda.'
                    : 'Aún no hay anaqueles registrados.'}
                </div>
              )}

            {anaquelesFiltrados.map((anaquel) => {
              const seleccionado = anaquelFiltroId === anaquel.id_anaquel
              const cantidadNiveles = nivelesDeAnaquel(anaquel.id_anaquel).length

              return (
                <button
                  key={anaquel.id_anaquel}
                  type="button"
                  onClick={() =>
                    setAnaquelFiltroId(seleccionado ? null : anaquel.id_anaquel)
                  }
                  className={`w-full text-left group rounded-xl border p-3 transition-all cursor-pointer ${
                    seleccionado
                      ? 'border-violet-300 bg-violet-50/80 shadow-xs'
                      : 'border-transparent hover:border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold ${
                        seleccionado
                          ? 'bg-violet-700 text-white'
                          : 'bg-slate-100 text-slate-800 group-hover:bg-violet-100 group-hover:text-violet-800'
                      }`}
                    >
                      <Layers className="h-3 w-3" />
                      {anaquel.codigo}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      {cantidadNiveles}{' '}
                      {cantidadNiveles === 1 ? 'nivel' : 'niveles'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                    {anaquel.descripcion}
                  </p>
                </button>
              )
            })}
          </div>
        </section>

        {/* Panel Detalle (Derecha) */}
        <section className="lg:col-span-7">
          {nivelesQuery.isLoading && (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
              <span>Cargando niveles...</span>
            </div>
          )}

          {nivelesQuery.isError && (
            <div className="bg-white rounded-2xl border border-red-200 p-6 text-sm text-red-600">
              {getApiErrorMessage(nivelesQuery.error)}
            </div>
          )}

          {/* MODO 1: Detalle del anaquel seleccionado (único centro de edición) */}
          {!nivelesQuery.isLoading &&
            !nivelesQuery.isError &&
            anaquelSeleccionado && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-violet-50/70 to-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-2.5 py-1 text-xs font-semibold text-white">
                        <Layers className="h-3.5 w-3.5" />
                        {anaquelSeleccionado.codigo}
                      </span>
                      <span className="text-xs font-medium text-violet-700 bg-violet-100 px-2 py-0.5 rounded-full">
                        {nivelesSeleccionados.length}{' '}
                        {nivelesSeleccionados.length === 1
                          ? 'repisa'
                          : 'repisas'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mt-2">
                      {anaquelSeleccionado.descripcion}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => abrirEditarAnaquel(anaquelSeleccionado)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Editar anaquel</span>
                    </button>
                    <button
                      type="button"
                      onClick={abrirCrearNivel}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-violet-800 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Agregar nivel</span>
                    </button>
                  </div>
                </div>

                {/* Repisas de Estantería */}
                <div className="p-6">
                  {nivelesSeleccionados.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-violet-200 bg-violet-50/30 p-10 text-center space-y-3">
                      <p className="text-sm text-slate-600">
                        Este anaquel todavía no tiene niveles configurados.
                      </p>
                      <button
                        type="button"
                        onClick={abrirCrearNivel}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-violet-800 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Crear primer nivel</span>
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-xl border-2 border-slate-200 bg-slate-50/70 p-4 space-y-3">
                      {nivelesSeleccionados.map((nivel, index) => (
                        <div
                          key={nivel.id_nivel}
                          className="group relative rounded-lg bg-white border border-slate-200 border-b-4 border-b-violet-200 px-4 py-3.5 flex items-center justify-between gap-4 shadow-2xs hover:border-violet-300 hover:border-b-violet-400 transition-all"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="h-8 w-8 rounded-lg bg-violet-50 border border-violet-200 text-violet-700 text-xs font-bold flex items-center justify-center shrink-0">
                              {index + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {nivel.no_nivel}
                              </p>
                              <p className="text-xs text-slate-500">
                                Ubicación: {nivel.codigo_anaquel} ·{' '}
                                {nivel.no_nivel}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => abrirEditarNivel(nivel)}
                              className="rounded-lg p-2 text-slate-400 hover:bg-violet-50 hover:text-violet-700 cursor-pointer"
                              title="Editar nivel"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>

                            {esAdmin && (
                              <button
                                type="button"
                                onClick={() => setNivelEliminar(nivel)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                title="Eliminar nivel"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

          {/* MODO 2: "Ver todos" -> Tarjetas de Estantería limpias (solo exploración) */}
          {!nivelesQuery.isLoading &&
            !nivelesQuery.isError &&
            !anaquelSeleccionado && (
              <div>
                {anaquelesFiltrados.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
                    No hay anaqueles para mostrar. Crea el primero desde el
                    panel izquierdo.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {anaquelesFiltrados.map((anaquel) => {
                      const susNiveles = nivelesDeAnaquel(anaquel.id_anaquel)

                      return (
                        <article
                          key={anaquel.id_anaquel}
                          onClick={() => setAnaquelFiltroId(anaquel.id_anaquel)}
                          className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-violet-300 hover:shadow-md transition-all flex flex-col overflow-hidden cursor-pointer"
                        >
                          <div className="px-4 py-3.5 border-b border-slate-100 bg-gradient-to-r from-violet-50/60 to-white">
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1 rounded-md bg-violet-700 px-2 py-0.5 text-xs font-semibold text-white">
                                <Layers className="h-3 w-3" />
                                {anaquel.codigo}
                              </span>
                              <span className="text-xs text-slate-500">
                                {susNiveles.length}{' '}
                                {susNiveles.length === 1 ? 'nivel' : 'niveles'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1.5 line-clamp-1">
                              {anaquel.descripcion}
                            </p>
                          </div>

                          <div className="p-3.5 flex-1 bg-slate-50/50 space-y-2">
                            {susNiveles.length === 0 ? (
                              <p className="text-xs text-slate-400 italic py-4 text-center">
                                Sin niveles asignados
                              </p>
                            ) : (
                              susNiveles.map((nivel) => (
                                <div
                                  key={nivel.id_nivel}
                                  className="rounded-lg bg-white border border-slate-200 border-b-2 border-b-violet-200 px-3 py-2 flex items-center justify-between"
                                >
                                  <span className="text-xs font-medium text-slate-800 truncate">
                                    {nivel.no_nivel}
                                  </span>
                                </div>
                              ))
                            )}
                          </div>

                          <div className="px-4 py-2.5 border-t border-slate-100 bg-white flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500 group-hover:text-violet-700 transition-colors">
                              Gestionar estantería →
                            </span>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
        </section>
      </div>

      {/* Modales */}
      <AnaquelModal
        isOpen={modalAnaquelAbierto}
        onClose={() => {
          setModalAnaquelAbierto(false)
          setAnaquelEditar(null)
        }}
        anaquelEditar={anaquelEditar}
        onSubmit={handleGuardarAnaquel}
        isSubmitting={
          crearAnaquelMutation.isPending || actualizarAnaquelMutation.isPending
        }
      />

      <NivelModal
        isOpen={modalNivelAbierto}
        onClose={() => {
          setModalNivelAbierto(false)
          setNivelEditar(null)
        }}
        nivelEditar={nivelEditar}
        anaquel={anaquelSeleccionado ?? null}
        onCrear={handleCrearNivel}
        onActualizar={handleActualizarNivel}
        isSubmitting={
          crearNivelMutation.isPending || actualizarNivelMutation.isPending
        }
      />

      <ConfirmDialog
        isOpen={Boolean(nivelEliminar)}
        onClose={() => setNivelEliminar(null)}
        onConfirm={() => {
          if (nivelEliminar) {
            eliminarNivelMutation.mutate({ id: nivelEliminar.id_nivel })
          }
        }}
        title="Eliminar nivel"
        description={`¿Seguro que deseas eliminar el nivel "${nivelEliminar?.no_nivel ?? ''}" del anaquel ${nivelEliminar?.codigo_anaquel ?? ''}?`}
        confirmText="Sí, eliminar"
        isLoading={eliminarNivelMutation.isPending}
      />
    </div>
  )
}