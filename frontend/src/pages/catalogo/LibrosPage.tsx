import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Barcode,
  BookOpen,
  Eye,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Pagination } from '../../components/ui/Pagination'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { getApiErrorMessage } from '../../lib/api'
import type {
  EjemplarFormValues,
  LibroFormValues,
} from '../../schemas/catalogo.schema'
import { anaquelesService } from '../../services/anaquelesService'
import { ejemplaresService } from '../../services/ejemplaresService'
import { librosService } from '../../services/librosService'
import { nivelesService } from '../../services/nivelesService'
import type {
  Anaquel,
  Ejemplar,
  EstadoFisico,
  EstadoSistema,
  Libro,
  Nivel,
} from '../../types'
import { EjemplarModal } from './EjemplarModal'
import { LibroDetalleModal } from './LibroDetalleModal'
import { LibroModal } from './LibroModal'

type VistaActiva = 'titulos' | 'inventario'

const POR_PAGINA_LIBROS = 8
const POR_PAGINA_EJEMPLARES = 8

const FILTROS_ESTADO_SISTEMA: {
  valor: 'todos' | EstadoSistema
  label: string
  dotClass?: string
}[] = [
  { valor: 'todos', label: 'Todos' },
  { valor: 'disponible', label: 'Disponible', dotClass: 'bg-emerald-500' },
  { valor: 'prestado', label: 'Prestado', dotClass: 'bg-violet-500' },
  {
    valor: 'en mantenimiento',
    label: 'En mantenimiento',
    dotClass: 'bg-amber-500',
  },
  { valor: 'perdido', label: 'Perdido', dotClass: 'bg-rose-500' },
  { valor: 'dado de baja', label: 'Dado de baja', dotClass: 'bg-slate-400' },
]

export function LibrosPage() {
  const queryClient = useQueryClient()
  const { usuario } = useAuth()
  const esAdmin = usuario?.rol === 'administrador'

  // Navegación entre vistas (Opción 1: Segmentado)
  const [vista, setVista] = useState<VistaActiva>('titulos')

  // Filtros y paginación: Títulos
  const [busquedaLibro, setBusquedaLibro] = useState('')
  const [categoriaFiltro, setCategoriaFiltro] = useState('todas')
  const [paginaLibros, setPaginaLibros] = useState(1)

  // Filtros y paginación: Inventario físico
  const [busquedaEjemplar, setBusquedaEjemplar] = useState('')
  const [estadoSistemaFiltro, setEstadoSistemaFiltro] = useState<
    'todos' | EstadoSistema
  >('todos')
  const [estadoFisicoFiltro, setEstadoFisicoFiltro] = useState<
    'todos' | EstadoFisico
  >('todos')
  const [anaquelFiltro, setAnaquelFiltro] = useState<number>(0)
  const [libroFiltroId, setLibroFiltroId] = useState<number | null>(null)
  const [paginaEjemplares, setPaginaEjemplares] = useState(1)

  // Estados de modales: Libros
  const [libroDetalle, setLibroDetalle] = useState<Libro | null>(null)
  const [modalLibroAbierto, setModalLibroAbierto] = useState(false)
  const [libroEditar, setLibroEditar] = useState<Libro | null>(null)
  const [libroEliminar, setLibroEliminar] = useState<Libro | null>(null)

  // Estados de modales: Ejemplares
  const [modalEjemplarAbierto, setModalEjemplarAbierto] = useState(false)
  const [ejemplarEditar, setEjemplarEditar] = useState<Ejemplar | null>(null)
  const [ejemplarEliminar, setEjemplarEliminar] = useState<Ejemplar | null>(
    null,
  )

  // 1: LECTURA DE DATOS (useQuery)
  const librosQuery = useQuery({
    queryKey: ['libros'],
    queryFn: () => librosService.obtenerTodos(),
  })

  const ejemplaresQuery = useQuery({
    queryKey: ['ejemplares'],
    queryFn: () => ejemplaresService.obtenerTodos(),
  })

  const anaquelesQuery = useQuery({
    queryKey: ['anaqueles'],
    queryFn: anaquelesService.obtenerTodos
  }) 

  const nivelesQuery = useQuery({
    queryKey: ['niveles'],
    queryFn: nivelesService.obtenerTodos
  })

  const libros: Libro[] = librosQuery.data ?? []
  const ejemplares: Ejemplar[] = ejemplaresQuery.data ?? []
  const anaqueles: Anaquel[] = anaquelesQuery.data ?? [] 
  const niveles: Nivel[] = nivelesQuery.data ?? [] 

  const cargandoLibros = librosQuery.isLoading
  const errorLibros: unknown = librosQuery.isError ? librosQuery.error: null
  const cargandoEjemplares = ejemplaresQuery.isLoading 
  const errorEjemplares: unknown = ejemplaresQuery.isError ? ejemplaresQuery.error: null

  // 2: MUTACIONES DE LIBROS (useMutation)
  const crearLibroMutation = useMutation({
    mutationFn: (payload: LibroFormValues) => librosService.crear(payload),
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['libros'] })
        toast.success('Libro creado correctamente')
        setModalLibroAbierto(false)
    },
    onError: (error) => {
        toast.error(getApiErrorMessage(error))
    },
  })

  const actualizarLibroMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: LibroFormValues }) => 
        librosService.actualizar(id, payload),
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['libros'] })
        queryClient.invalidateQueries({ queryKey: ['ejemplares'] })
        toast.success('Libro actualizado correctamente')
        setModalLibroAbierto(false)
        setLibroEditar(null)
    },
    onError: (error) => {
        toast.error(getApiErrorMessage(error))
    },
  })

  const eliminarLibroMutation = useMutation({
    mutationFn: ( id: number ) => librosService.eliminar(id),
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['libros'] })
        toast.success('Libro eliminado correctamente')
        setLibroEliminar(null)
    },
    onError: (error) => {
        toast.error(getApiErrorMessage(error))
    },
  })

  const guardandoLibro = crearLibroMutation.isPending || actualizarLibroMutation.isPending 
  const eliminandoLibro = eliminarLibroMutation.isPending 

  // 3: MUTACIONES DE EJEMPLARES (useMutation)
  const crearEjemplarMutation = useMutation({
    mutationFn: (payload: EjemplarFormValues) => ejemplaresService.crear(payload),
    onSuccess: (nuevoEjemplar) => {
        queryClient.invalidateQueries({ queryKey: ['ejemplares'] })
        toast.success(
          `Ejemplar ${nuevoEjemplar.codigo_inventario} creado correctamente`,
        )
        setModalEjemplarAbierto(false)
    },
    onError: (error) => {
        toast.error(getApiErrorMessage(error))
    },
  })

  const actualizarEjemplarMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: EjemplarFormValues}) => 
        ejemplaresService.actualizar(id, payload),
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['ejemplares'] })
        toast.success('Ejemplar actualizado correctamente')
        setModalEjemplarAbierto(false)
        setEjemplarEditar(null)
    },
    onError: (error) => {
        toast.error(getApiErrorMessage(error))
    },
  })

  const eliminarEjemplarMutation = useMutation({
    mutationFn: ( id: number ) => ejemplaresService.eliminar(id),
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['ejemplares'] })
        toast.success('Ejemplar eliminado correctamente')
        setEjemplarEliminar(null)
    },
    onError: (error) => {
        toast.error(getApiErrorMessage(error))
    },
  })

  const guardandoEjemplar = crearEjemplarMutation.isPending || actualizarEjemplarMutation.isPending 
  const eliminandoEjemplar = eliminarEjemplarMutation.isPending

  // 4: HANDLERS DE GUARDADO Y ELIMINACIÓN
  const handleGuardarLibro = async (_values: LibroFormValues) => {
    if (libroEditar) {
        await actualizarLibroMutation.mutateAsync({
            id: libroEditar.id_libro,
            payload: _values,
        })
    } else {
        await crearLibroMutation.mutateAsync(_values)
    }
  }

  const handleConfirmarEliminarLibro = () => {
    if (libroEliminar) {
        eliminarLibroMutation.mutate(libroEliminar.id_libro)
    }
  }

  const handleGuardarEjemplar = async (_values: EjemplarFormValues) => {
    if (ejemplarEditar) {
        await actualizarEjemplarMutation.mutateAsync({
            id: ejemplarEditar.id_ejemplar,
            payload: _values,
        })
    } else {
        await crearEjemplarMutation.mutateAsync(_values)
    }
  }

  const handleConfirmarEliminarEjemplar = () => {
    if (ejemplarEliminar) {
        eliminarEjemplarMutation.mutate(ejemplarEliminar.id_ejemplar)
    }
  }

  // Manejadores de UI (ya listos)
  const abrirCrearLibro = () => {
    setLibroEditar(null)
    setModalLibroAbierto(true)
  }

  const abrirEditarLibro = (libro: Libro) => {
    setLibroEditar(libro)
    setModalLibroAbierto(true)
  }

  const abrirCrearEjemplar = () => {
    setEjemplarEditar(null)
    setModalEjemplarAbierto(true)
  }

  const abrirEditarEjemplar = (ejemplar: Ejemplar) => {
    setEjemplarEditar(ejemplar)
    setModalEjemplarAbierto(true)
  }

  // Puente desde la ficha de un libro hacia Inventario físico filtrado
  const handleIrAInventarioDeLibro = (libroId: number) => {
    setLibroDetalle(null)
    setLibroFiltroId(libroId)
    setEstadoSistemaFiltro('todos')
    setEstadoFisicoFiltro('todos')
    setAnaquelFiltro(0)
    setBusquedaEjemplar('')
    setPaginaEjemplares(1)
    setVista('inventario')
  }

  // Derivaciones para la vista de Títulos
  const categorias = Array.from(new Set(libros.map((l) => l.categoria))).sort()

  const ejemplaresPorLibro = (idLibro: number) =>
    ejemplares.filter((e) => e.libro_id === idLibro)

  const librosFiltrados = libros.filter((libro) => {
    const coincideCategoria =
      categoriaFiltro === 'todas' || libro.categoria === categoriaFiltro
    const termino = busquedaLibro.trim().toLowerCase()
    if (!termino) return coincideCategoria

    return (
      coincideCategoria &&
      (libro.titulo.toLowerCase().includes(termino) ||
        libro.autores.toLowerCase().includes(termino) ||
        libro.categoria.toLowerCase().includes(termino) ||
        (libro.isbn_10?.toLowerCase().includes(termino) ?? false) ||
        (libro.isbn_13?.toLowerCase().includes(termino) ?? false))
    )
  })

  const totalPaginasLibros = Math.max(
    1,
    Math.ceil(librosFiltrados.length / POR_PAGINA_LIBROS),
  )
  const paginaLibrosSegura = Math.min(paginaLibros, totalPaginasLibros)
  const librosPaginados = librosFiltrados.slice(
    (paginaLibrosSegura - 1) * POR_PAGINA_LIBROS,
    paginaLibrosSegura * POR_PAGINA_LIBROS,
  )

  // Derivaciones para la vista de Inventario físico
  const libroFiltradoActual = libros.find((l) => l.id_libro === libroFiltroId)

  const autorPorLibroId = new Map(libros.map((l) => [l.id_libro, l.autores]))

  const ejemplaresFiltrados = ejemplares.filter((ejemplar) => {
    if (libroFiltroId !== null && ejemplar.libro_id !== libroFiltroId) {
      return false
    }
    if (
      estadoSistemaFiltro !== 'todos' &&
      ejemplar.estado_sistema !== estadoSistemaFiltro
    ) {
      return false
    }
    if (
      estadoFisicoFiltro !== 'todos' &&
      ejemplar.estado_fisico !== estadoFisicoFiltro
    ) {
      return false
    }
    if (anaquelFiltro !== 0 && ejemplar.id_anaquel !== anaquelFiltro) {
      return false
    }

    const termino = busquedaEjemplar.trim().toLowerCase()
    if (!termino) return true

    return (
      ejemplar.codigo_inventario.toLowerCase().includes(termino) ||
      ejemplar.titulo_libro.toLowerCase().includes(termino) ||
      ejemplar.codigo_anaquel.toLowerCase().includes(termino)
    )
  })

  const totalPaginasEjemplares = Math.max(
    1,
    Math.ceil(ejemplaresFiltrados.length / POR_PAGINA_EJEMPLARES),
  )
  const paginaEjemplaresSegura = Math.min(
    paginaEjemplares,
    totalPaginasEjemplares,
  )
  const ejemplaresPaginados = ejemplaresFiltrados.slice(
    (paginaEjemplaresSegura - 1) * POR_PAGINA_EJEMPLARES,
    paginaEjemplaresSegura * POR_PAGINA_EJEMPLARES,
  )

  return (
    <div className="space-y-6">
      {/* Encabezado + Selector Segmentado (Opción 1) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Libros y Ejemplares
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Administra el catálogo bibliográfico y el inventario físico de la
            biblioteca
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs self-start">
          <button
            type="button"
            onClick={() => setVista('titulos')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
              vista === 'titulos'
                ? 'bg-violet-700 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Títulos</span>
          </button>
          <button
            type="button"
            onClick={() => setVista('inventario')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
              vista === 'inventario'
                ? 'bg-violet-700 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Barcode className="h-3.5 w-3.5" />
            <span>Inventario físico</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* VISTA 1: TÍTULOS (Tabla Opción 1)                                 */}
      {/* ================================================================= */}
      {vista === 'titulos' && (
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Barra de herramientas */}
          <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={busquedaLibro}
                onChange={(e) => {
                  setBusquedaLibro(e.target.value)
                  setPaginaLibros(1)
                }}
                placeholder="Buscar por título, autor, categoría o ISBN..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none"
              />
              {busquedaLibro && (
                <button
                  type="button"
                  onClick={() => {
                    setBusquedaLibro('')
                    setPaginaLibros(1)
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={categoriaFiltro}
                onChange={(e) => {
                  setCategoriaFiltro(e.target.value)
                  setPaginaLibros(1)
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-violet-500 focus:outline-none"
              >
                <option value="todas">Todas las categorías</option>
                {categorias.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={abrirCrearLibro}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-3.5 py-2 text-xs font-medium text-white shadow-xs hover:bg-violet-800 transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Nuevo libro</span>
              </button>
            </div>
          </div>

          {/* Estados de carga / error */}
          {cargandoLibros && (
            <div className="p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
              <span>Cargando catálogo de libros...</span>
            </div>
          )}

          {Boolean(errorLibros) && (
            <div className="p-6 text-sm text-red-600">
              {getApiErrorMessage(errorLibros)}
            </div>
          )}

          {/* Tabla de Títulos */}
          {!cargandoLibros && !errorLibros && (
            <>
              {librosPaginados.length === 0 ? (
                <div className="p-12 text-center text-sm text-slate-500">
                  {busquedaLibro || categoriaFiltro !== 'todas'
                    ? 'No se encontraron libros con los filtros actuales.'
                    : 'Aún no hay libros registrados en el catálogo.'}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">Título y autor</th>
                        <th className="py-3 px-4">Categoría</th>
                        <th className="py-3 px-4">ISBN / Editorial</th>
                        <th className="py-3 px-4">Ejemplares</th>
                        <th className="py-3 px-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {librosPaginados.map((libro) => {
                        const copias = ejemplaresPorLibro(libro.id_libro)
                        const disponibles = copias.filter(
                          (c) => c.estado_sistema === 'disponible',
                        ).length

                        return (
                          <tr
                            key={libro.id_libro}
                            onClick={() => setLibroDetalle(libro)}
                            className="group hover:bg-violet-50/40 transition-colors cursor-pointer"
                          >
                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-slate-900 group-hover:text-violet-800 transition-colors">
                                {libro.titulo}
                              </p>
                              <p className="text-slate-500 mt-0.5">
                                {libro.autores}
                              </p>
                            </td>

                            <td className="py-3.5 px-4">
                              <span className="inline-flex rounded-full bg-violet-50 border border-violet-200 px-2.5 py-0.5 text-[11px] font-medium text-violet-700">
                                {libro.categoria}
                              </span>
                            </td>

                            <td className="py-3.5 px-4">
                              <p className="font-mono text-[11px] text-slate-700">
                                {libro.isbn_13 || libro.isbn_10 || 'Sin ISBN'}
                              </p>
                              <p className="text-slate-400 mt-0.5">
                                {[libro.editorial, libro.anio_publicacion]
                                  .filter(Boolean)
                                  .join(' · ') || '—'}
                              </p>
                            </td>

                            <td className="py-3.5 px-4">
                              {copias.length === 0 ? (
                                <span className="text-slate-400 italic">
                                  Sin copias
                                </span>
                              ) : (
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                                    disponibles > 0
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : 'bg-slate-100 text-slate-600 border-slate-200'
                                  }`}
                                >
                                  <span
                                    className={`h-1.5 w-1.5 rounded-full ${
                                      disponibles > 0
                                        ? 'bg-emerald-500'
                                        : 'bg-slate-400'
                                    }`}
                                  />
                                  {disponibles} / {copias.length} disponible(s).
                                </span>
                              )}
                            </td>

                            <td
                              className="py-3.5 px-4 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setLibroDetalle(libro)}
                                  className="rounded-lg p-1.5 text-slate-400 hover:bg-violet-50 hover:text-violet-700 cursor-pointer"
                                  title="Ver ficha y ejemplares"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => abrirEditarLibro(libro)}
                                  className="rounded-lg p-1.5 text-slate-400 hover:bg-violet-50 hover:text-violet-700 cursor-pointer"
                                  title="Editar libro"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                {esAdmin && (
                                  <button
                                    type="button"
                                    onClick={() => setLibroEliminar(libro)}
                                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                    title="Eliminar libro"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              <Pagination
                paginaActual={paginaLibrosSegura}
                totalPaginas={totalPaginasLibros}
                totalRegistros={librosFiltrados.length}
                porPagina={POR_PAGINA_LIBROS}
                etiqueta="libros"
                onCambiarPagina={setPaginaLibros}
              />
            </>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* VISTA 2: INVENTARIO FÍSICO (Filtros limpios sin KPIs + Tabla)     */}
      {/* ================================================================= */}
      {vista === 'inventario' && (
        <div className="space-y-4">
          {/* Píldoras de filtro por estado del sistema (sin cantidades KPI) */}
          <div className="flex flex-wrap items-center gap-2">
            {FILTROS_ESTADO_SISTEMA.map((filtro) => {
              const activo = estadoSistemaFiltro === filtro.valor
              return (
                <button
                  key={filtro.valor}
                  type="button"
                  onClick={() => {
                    setEstadoSistemaFiltro(filtro.valor)
                    setPaginaEjemplares(1)
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all cursor-pointer ${
                    activo
                      ? 'border-violet-700 bg-violet-700 text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50/50'
                  }`}
                >
                  {filtro.dotClass && (
                    <span
                      className={`h-2 w-2 rounded-full ${
                        activo ? 'bg-white' : filtro.dotClass
                      }`}
                    />
                  )}
                  <span>{filtro.label}</span>
                </button>
              )
            })}
          </div>

          {/* Chip activo cuando se entra desde el puente de un libro */}
          {libroFiltradoActual && (
            <div className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 flex items-center justify-between gap-3">
              <p className="text-xs text-violet-900">
                Filtrado por título:{' '}
                <span className="font-semibold">
                  {libroFiltradoActual.titulo}
                </span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setLibroFiltroId(null)
                  setPaginaEjemplares(1)
                }}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-violet-700 hover:bg-violet-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>Ver todos los títulos</span>
              </button>
            </div>
          )}

          {/* Tarjeta principal del inventario */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Barra de filtros */}
            <div className="p-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center gap-3">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={busquedaEjemplar}
                  onChange={(e) => {
                    setBusquedaEjemplar(e.target.value)
                    setPaginaEjemplares(1)
                  }}
                  placeholder="Buscar por código BIB-XXXXXX, título o anaquel..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none"
                />
                {busquedaEjemplar && (
                  <button
                    type="button"
                    onClick={() => {
                      setBusquedaEjemplar('')
                      setPaginaEjemplares(1)
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Limpiar búsqueda"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={estadoFisicoFiltro}
                  onChange={(e) => {
                    setEstadoFisicoFiltro(
                      e.target.value as 'todos' | EstadoFisico,
                    )
                    setPaginaEjemplares(1)
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-violet-500 focus:outline-none"
                >
                  <option value="todos">Estado físico: Todos</option>
                  <option value="nuevo">Nuevo</option>
                  <option value="bueno">Bueno</option>
                  <option value="regular">Regular</option>
                  <option value="deteriorado">Deteriorado</option>
                </select>

                <select
                  value={anaquelFiltro}
                  onChange={(e) => {
                    setAnaquelFiltro(Number(e.target.value))
                    setPaginaEjemplares(1)
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-violet-500 focus:outline-none"
                >
                  <option value={0}>Anaquel: Todos</option>
                  {anaqueles.map((anaquel) => (
                    <option key={anaquel.id_anaquel} value={anaquel.id_anaquel}>
                      {anaquel.codigo} · {anaquel.descripcion}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={abrirCrearEjemplar}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-3.5 py-2 text-xs font-medium text-white shadow-xs hover:bg-violet-800 transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Nuevo ejemplar</span>
                </button>
              </div>
            </div>

            {/* Estados de carga / error */}
            {cargandoEjemplares && (
              <div className="p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
                <span>Cargando inventario de ejemplares...</span>
              </div>
            )}

            {Boolean(errorEjemplares) && (
              <div className="p-6 text-sm text-red-600">
                {getApiErrorMessage(errorEjemplares)}
              </div>
            )}

            {/* Tabla de Ejemplares */}
            {!cargandoEjemplares && !errorEjemplares && (
              <>
                {ejemplaresPaginados.length === 0 ? (
                  <div className="p-12 text-center text-sm text-slate-500">
                    No se encontraron ejemplares con los filtros seleccionados.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          <th className="py-3 px-4">Código</th>
                          <th className="py-3 px-4">Libro</th>
                          <th className="py-3 px-4">Ubicación</th>
                          <th className="py-3 px-4">Estado físico</th>
                          <th className="py-3 px-4">Estado sistema</th>
                          <th className="py-3 px-4 text-right">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {ejemplaresPaginados.map((ejemplar) => (
                          <tr
                            key={ejemplar.id_ejemplar}
                            className="hover:bg-slate-50/80 transition-colors"
                          >
                            <td className="py-3.5 px-4">
                              <span className="inline-flex rounded-md bg-violet-50 border border-violet-200 px-2.5 py-1 font-mono text-xs font-semibold text-violet-700">
                                {ejemplar.codigo_inventario}
                              </span>
                            </td>

                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-slate-900">
                                {ejemplar.titulo_libro}
                              </p>
                              {autorPorLibroId.get(ejemplar.libro_id) && (
                                <p className="text-slate-500 mt-0.5">
                                  {autorPorLibroId.get(ejemplar.libro_id)}
                                </p>
                              )}
                            </td>

                            <td className="py-3.5 px-4">
                              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                                <MapPin className="h-3.5 w-3.5 text-violet-600" />
                                {ejemplar.codigo_anaquel} · {ejemplar.no_nivel}
                              </span>
                            </td>

                            <td className="py-3.5 px-4">
                              <StatusBadge
                                tipo="fisico"
                                valor={ejemplar.estado_fisico}
                              />
                            </td>

                            <td className="py-3.5 px-4">
                              <StatusBadge
                                tipo="sistema"
                                valor={ejemplar.estado_sistema}
                              />
                            </td>

                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => abrirEditarEjemplar(ejemplar)}
                                  className="rounded-lg p-1.5 text-slate-400 hover:bg-violet-50 hover:text-violet-700 cursor-pointer"
                                  title="Editar ejemplar"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                {esAdmin && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEjemplarEliminar(ejemplar)
                                    }
                                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                    title="Eliminar ejemplar"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <Pagination
                  paginaActual={paginaEjemplaresSegura}
                  totalPaginas={totalPaginasEjemplares}
                  totalRegistros={ejemplaresFiltrados.length}
                  porPagina={POR_PAGINA_EJEMPLARES}
                  etiqueta="ejemplares"
                  onCambiarPagina={setPaginaEjemplares}
                />
              </>
            )}
          </section>
        </div>
      )}

      {/* Modales */}
      <LibroDetalleModal
        libro={libroDetalle}
        ejemplares={
          libroDetalle ? ejemplaresPorLibro(libroDetalle.id_libro) : []
        }
        onClose={() => setLibroDetalle(null)}
        onGestionarInventario={handleIrAInventarioDeLibro}
      />

      <LibroModal
        isOpen={modalLibroAbierto}
        onClose={() => {
          setModalLibroAbierto(false)
          setLibroEditar(null)
        }}
        libroEditar={libroEditar}
        onSubmit={handleGuardarLibro}
        isSubmitting={guardandoLibro}
      />

      <EjemplarModal
        isOpen={modalEjemplarAbierto}
        onClose={() => {
          setModalEjemplarAbierto(false)
          setEjemplarEditar(null)
        }}
        ejemplarEditar={ejemplarEditar}
        libroIdInicial={libroFiltroId}
        libros={libros}
        anaqueles={anaqueles}
        niveles={niveles}
        onSubmit={handleGuardarEjemplar}
        isSubmitting={guardandoEjemplar}
      />

      <ConfirmDialog
        isOpen={Boolean(libroEliminar)}
        onClose={() => setLibroEliminar(null)}
        onConfirm={handleConfirmarEliminarLibro}
        title="Eliminar libro"
        description={`¿Seguro que deseas eliminar "${libroEliminar?.titulo ?? ''}"? Solo se podrá borrar si no tiene ejemplares asociados.`}
        confirmText="Sí, eliminar"
        isLoading={eliminandoLibro}
      />

      <ConfirmDialog
        isOpen={Boolean(ejemplarEliminar)}
        onClose={() => setEjemplarEliminar(null)}
        onConfirm={handleConfirmarEliminarEjemplar}
        title="Eliminar ejemplar"
        description={`¿Seguro que deseas eliminar el ejemplar ${ejemplarEliminar?.codigo_inventario ?? ''}? Su código no volverá a reutilizarse.`}
        confirmText="Sí, eliminar"
        isLoading={eliminandoEjemplar}
      />
    </div>
  )
}