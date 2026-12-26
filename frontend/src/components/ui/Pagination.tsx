import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  paginaActual: number
  totalPaginas: number
  totalRegistros: number
  porPagina: number
  etiqueta: string
  onCambiarPagina: (pagina: number) => void
}

export function Pagination({
  paginaActual,
  totalPaginas,
  totalRegistros,
  porPagina,
  etiqueta,
  onCambiarPagina,
}: PaginationProps) {
  if (totalRegistros === 0) return null

  const inicio = (paginaActual - 1) * porPagina + 1
  const fin = Math.min(paginaActual * porPagina, totalRegistros)

  const generarPaginas = (): (number | '...')[] => {
    if (totalPaginas <= 5) {
      return Array.from({ length: totalPaginas }, (_, i) => i + 1)
    }

    const paginas: (number | '...')[] = [1]
    if (paginaActual > 3) paginas.push('...')

    const desde = Math.max(2, paginaActual - 1)
    const hasta = Math.min(totalPaginas - 1, paginaActual + 1)
    for (let i = desde; i <= hasta; i++) {
      paginas.push(i)
    }

    if (paginaActual < totalPaginas - 2) paginas.push('...')
    paginas.push(totalPaginas)
    return paginas
  }

  return (
    <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <p className="text-xs text-slate-500">
        Mostrando{' '}
        <span className="font-semibold text-slate-800">
          {inicio}–{fin}
        </span>{' '}
        de <span className="font-semibold text-slate-800">{totalRegistros}</span>{' '}
        {etiqueta}
      </p>

      {totalPaginas > 1 && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={paginaActual === 1}
            onClick={() => onCambiarPagina(paginaActual - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Anterior</span>
          </button>

          {generarPaginas().map((item, idx) =>
            item === '...' ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-1.5 text-xs text-slate-400"
              >
                ...
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onCambiarPagina(item)}
                className={`h-7 min-w-7 rounded-lg px-2 text-xs font-medium transition-colors cursor-pointer ${
                  item === paginaActual
                    ? 'bg-violet-700 text-white shadow-2xs'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-violet-50 hover:text-violet-700'
                }`}
              >
                {item}
              </button>
            ),
          )}

          <button
            type="button"
            disabled={paginaActual === totalPaginas}
            onClick={() => onCambiarPagina(paginaActual + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Siguiente</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}