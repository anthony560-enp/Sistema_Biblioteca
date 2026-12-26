import { useQuery } from '@tanstack/react-query'
import {
  BookOpen,
  ChevronRight,
  Loader2,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Pagination } from '../../components/ui/Pagination'
import { getApiErrorMessage } from '../../lib/api'
import { ejemplaresService } from '../../services/ejemplaresService'
import { librosService } from '../../services/librosService'
import type { Ejemplar, Libro } from '../../types'
import {
  CatalogoDetalleModal,
  type LibroCatalogo,
  type UbicacionAgrupada,
} from './CatalogoDetalleModal'

const SIN_LIBROS: Libro[] = []
const SIN_EJEMPLARES: Ejemplar[] = []
const POR_PAGINA = 8
const ESTADOS_EXCLUIDOS = new Set(["perdido", "dado de baja"])

export function CatalogoPage() {
  // Estados de filtros, paginación y modal
  const [busqueda, setBusqueda] = useState('')
  const [categoriaFiltro, setCategoriaFiltro] = useState('todas')
  const [soloDisponibles, setSoloDisponibles] = useState(false)
  const [pagina, setPagina] = useState(1)
  const [libroSeleccionado, setLibroSeleccionado] =
    useState<LibroCatalogo | null>(null)
  
  // 1. CONSULTA DE DATOS (useQuery)
  const librosQuery = useQuery({
    queryKey: ['libros'],
    queryFn: () => librosService.obtenerTodos(),
  })

  const ejemplaresQuery = useQuery({
    queryKey: ['ejemplares'],
    queryFn: () => ejemplaresService.obtenerTodos(),
  })

  const libros: Libro[] = librosQuery.data ?? SIN_LIBROS
  const ejemplares: Ejemplar[] = ejemplaresQuery.data ?? SIN_EJEMPLARES
  const cargando = librosQuery.isLoading || ejemplaresQuery.isLoading
  const error: unknown = librosQuery.error ?? ejemplaresQuery.error ?? null

  // 2: CONSTRUCCIÓN DEL CATÁLOGO Y AGRUPACIÓN POR UBICACIÓN (useMemo)
  const { catalogoBase, categorias } = useMemo(() => {
    const ejemplaresPorLibro = new Map<number, Ejemplar[]>()

    for (const ejemplar of ejemplares) {
        const estadoNormalizado = ejemplar.estado_sistema?.toLowerCase().trim()
        if (ESTADOS_EXCLUIDOS.has(estadoNormalizado)) continue

        const id_libro = ejemplar.libro_id
        const lista = ejemplaresPorLibro.get(id_libro) ?? []
        lista.push(ejemplar)
        ejemplaresPorLibro.set(id_libro, lista)
    }

    const catalogo: LibroCatalogo[] = []
    const categoriasSet = new Set<string>()

    for (const libro of libros) {
        const activos = ejemplaresPorLibro.get(libro.id_libro)
        
        if (!activos || activos.length === 0) continue

        let disponiblesCount = 0
        const ubicacionesMap = new Map<string, UbicacionAgrupada>()

        for (const ejemplar of activos) {
            if (ejemplar.estado_sistema?.toLowerCase().trim() === 'disponible') {
                disponiblesCount++

                const idUbicacion = `${ejemplar.codigo_anaquel} - ${ejemplar.no_nivel}`
                let ubicacion = ubicacionesMap.get(idUbicacion);

                if (!ubicacion) {
                    ubicacion = {
                        clave: idUbicacion,
                        codigo_anaquel: ejemplar.codigo_anaquel,
                        no_nivel: ejemplar.no_nivel,
                        disponibles: 0
                    }
                    ubicacionesMap.set(idUbicacion, ubicacion)
                }
                ubicacion.disponibles++
            }
        }
        const ubicaciones = Array.from(ubicacionesMap.values()).sort((a, b) => {
            const compAnaquel = a.codigo_anaquel.localeCompare(b.codigo_anaquel, 'es')
            if (compAnaquel !== 0) return compAnaquel 
            return a.no_nivel.localeCompare(b.no_nivel, 'es')
        })

        catalogo.push({
            libro,
            disponibles: disponiblesCount,
            totalesActivos: activos.length,
            ubicaciones
        })
        categoriasSet.add(libro.categoria)
    }
    return {
        catalogoBase: catalogo,
        categorias: Array.from(categoriasSet).sort((a, b) =>
            a.localeCompare(b, 'es')
        )
    }
  }, [libros, ejemplares])
  
  // 3: FILTRADO Y ORDENAMIENTO (useMemo)
  const librosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()
    
    const filtrados = catalogoBase.filter((item) => {
        // 1. Filtro "Solo disponibles"
        if (soloDisponibles && item.disponibles === 0) {
            return false
        }
        
        // 2. Filtro por categoria
        if (categoriaFiltro !== 'todas' && item.libro.categoria !== categoriaFiltro) {
            return false
        }

        // 3. Filtro por texto de búsqueda
        if (termino) {
            const { libro } = item
            const camposBuscables = [
                libro.titulo,
                libro.subtitulo,
                libro.autores,
                libro.categoria,
                libro.isbn_10,
                libro.isbn_13
            ]

            const coincide = camposBuscables.some((campo) => 
                campo?.toLowerCase().includes(termino)
            )

            if (!coincide) return false
        }
        return true
    })
    
    return filtrados.sort((a, b) => {
        const aDisponible = a.disponibles > 0 ? 1 : 0
        const bDisponible = b.disponibles > 0 ? 1 : 0

        if (aDisponible !== bDisponible) {
            return bDisponible - aDisponible
        }

        return a.libro.titulo.localeCompare(b.libro.titulo, 'es')
    })
}, [catalogoBase, soloDisponibles, categoriaFiltro, busqueda]) 

  // 4: PAGINACIÓN
  const totalPaginas = Math.max(1, Math.ceil(librosFiltrados.length / POR_PAGINA))
  const paginaSegura = Math.min(pagina, totalPaginas)
  const inicio = (paginaSegura - 1) * POR_PAGINA
  const librosPaginados = librosFiltrados.slice(inicio, inicio + POR_PAGINA)

  // 5: HANDLERS DE FILTROS Y LIMPIEZA
  const hayFiltrosActivos =
    busqueda.trim() !== '' || categoriaFiltro !== 'todas' || soloDisponibles

  const handleCambiarBusqueda = (valor: string) => {
    setBusqueda(valor)
    setPagina(1)
  }

  const handleCambiarCategoria = (categoria: string) => {
    setCategoriaFiltro(categoria)
    setPagina(1)
  }

  const handleToggleSoloDisponibles = () => {
    setSoloDisponibles((prev) => !prev)
    setPagina(1)
  }

  const handleLimpiarFiltros = () => {
    setBusqueda('')
    setCategoriaFiltro('todas')
    setSoloDisponibles(false)
    setPagina(1)
  }

  return (
    <div className="space-y-6">
      {/* SECCIÓN A: Encabezado de página */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Catálogo de la biblioteca
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Explora los títulos disponibles y ubica en qué anaquel encontrar cada
          ejemplar
        </p>
      </div>

      {/* SECCIÓN B: Contenedor principal (Barra de filtros + Lista + Paginador) */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* B.1: Barra de búsqueda, categoría y switch "Solo disponibles" */}
        <div className="p-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Input de búsqueda */}
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => handleCambiarBusqueda(e.target.value)}
              placeholder="Buscar por título, autor, categoría o ISBN..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => handleCambiarBusqueda('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Controles derechos: selector de categoría + toggle Solo disponibles */}
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={categoriaFiltro}
              onChange={(e) => handleCambiarCategoria(e.target.value)}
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
              role="switch"
              aria-checked={soloDisponibles}
              onClick={handleToggleSoloDisponibles}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                soloDisponibles
                  ? 'border-violet-300 bg-violet-50 text-violet-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span
                className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                  soloDisponibles ? 'bg-violet-700' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 rounded-full bg-white shadow-2xs transition-transform ${
                    soloDisponibles ? 'translate-x-3.5' : 'translate-x-0.5'
                  }`}
                />
              </span>
              <span>Solo disponibles</span>
            </button>

            {hayFiltrosActivos && (
              <button
                type="button"
                onClick={handleLimpiarFiltros}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Limpiar</span>
              </button>
            )}
          </div>
        </div>

        {/* B.2: Estados de carga y error */}
        {cargando && (
          <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
            <span>Cargando catálogo...</span>
          </div>
        )}

        {Boolean(error) && (
          <div className="p-6 text-sm text-red-600">
            {getApiErrorMessage(error)}
          </div>
        )}

        {/* B.3: Lista Bibliográfica (Opción 2) */}
        {!cargando && !error && (
          <>
            {librosPaginados.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <BookOpen className="h-8 w-8 text-slate-300 mx-auto" />
                <p className="text-sm font-medium text-slate-700">
                  {hayFiltrosActivos
                    ? 'No encontramos libros con los filtros aplicados.'
                    : 'Aún no hay títulos disponibles en el catálogo.'}
                </p>
                {hayFiltrosActivos && (
                  <button
                    type="button"
                    onClick={handleLimpiarFiltros}
                    className="text-xs font-medium text-violet-700 hover:text-violet-900 underline cursor-pointer"
                  >
                    Restablecer filtros
                  </button>
                )}
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {librosPaginados.map((item) => {
                  const { libro, disponibles, ubicaciones } = item
                  const hayDisponibles = disponibles > 0
                  const ubicacionPrincipal = ubicaciones[0]
                  const ubicacionesExtra = Math.max(0, ubicaciones.length - 1)

                  return (
                    <li key={libro.id_libro}>
                      <button
                        type="button"
                        onClick={() => setLibroSeleccionado(item)}
                        className="w-full text-left px-4 sm:px-5 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 hover:bg-violet-50/40 transition-colors group cursor-pointer"
                      >
                        {/* Lado izquierdo: ícono editorial + datos del libro */}
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div
                            className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                              hayDisponibles
                                ? 'border-violet-200 bg-violet-50 text-violet-700 group-hover:bg-violet-100'
                                : 'border-slate-200 bg-slate-50 text-slate-400'
                            }`}
                          >
                            <BookOpen className="h-4 w-4" />
                          </div>

                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="text-sm font-semibold text-slate-900 group-hover:text-violet-800 transition-colors">
                                {libro.titulo}
                              </h2>
                              <span className="inline-flex rounded-full bg-violet-50 border border-violet-200 px-2 py-0.5 text-[11px] font-medium text-violet-700">
                                {libro.categoria}
                              </span>
                            </div>

                            <p className="text-xs text-slate-600">
                              {libro.autores}
                            </p>

                            <p className="text-[11px] text-slate-400">
                              {[
                                libro.editorial,
                                libro.anio_publicacion,
                                libro.edicion,
                              ]
                                .filter(Boolean)
                                .join(' · ') || 'Datos editoriales no disponibles'}
                            </p>
                          </div>
                        </div>

                        {/* Lado derecho: disponibilidad + ubicación resumida + flecha */}
                        <div className="flex flex-wrap items-center gap-2 md:shrink-0 pl-13 md:pl-0">
                          {hayDisponibles ? (
                            <>
                              {ubicacionPrincipal && (
                                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                                  <MapPin className="h-3.5 w-3.5 text-violet-600 shrink-0" />
                                  <span>
                                    {ubicacionPrincipal.codigo_anaquel} ·{' '}
                                    {ubicacionPrincipal.no_nivel}
                                  </span>
                                  {ubicacionesExtra > 0 && (
                                    <span className="rounded bg-violet-100 px-1.5 py-0.5 text-[10px] font-semibold text-violet-800">
                                      +{ubicacionesExtra}
                                    </span>
                                  )}
                                </span>
                              )}

                              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                {disponibles}{' '}
                                {disponibles === 1
                                  ? 'disponible'
                                  : 'disponibles'}
                              </span>
                            </>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500">
                              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                              No disponible por el momento
                            </span>
                          )}

                          <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-violet-600 group-hover:translate-x-0.5 transition-all hidden sm:block" />
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}

            {/* B.4: Paginador reutilizable */}
            <Pagination
              paginaActual={paginaSegura}
              totalPaginas={totalPaginas}
              totalRegistros={librosFiltrados.length}
              porPagina={POR_PAGINA}
              etiqueta="títulos"
              onCambiarPagina={setPagina}
            />
          </>
        )}
      </section>

      {/* SECCIÓN C: Modal de detalle */}
      <CatalogoDetalleModal
        item={libroSeleccionado}
        onClose={() => setLibroSeleccionado(null)}
      />
    </div>
  )
}