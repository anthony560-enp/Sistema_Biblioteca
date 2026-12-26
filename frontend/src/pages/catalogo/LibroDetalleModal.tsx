import { ArrowRight, BookOpen, MapPin } from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import { StatusBadge } from '../../components/ui/StatusBadge'
import type { Ejemplar, Libro } from '../../types'

const LIMITE_VISTA_PREVIA = 5

interface LibroDetalleModalProps {
  libro: Libro | null
  ejemplares: Ejemplar[]
  onClose: () => void
  onGestionarInventario: (libroId: number) => void
}

export function LibroDetalleModal({
  libro,
  ejemplares,
  onClose,
  onGestionarInventario,
}: LibroDetalleModalProps) {
  if (!libro) return null

  const ejemplaresOrdenados = [...ejemplares].sort(
    (a, b) => a.id_ejemplar - b.id_ejemplar,
  )

  const ejemplaresVisibles = ejemplaresOrdenados.slice(0, LIMITE_VISTA_PREVIA)
  const ejemplaresRestantes = ejemplaresOrdenados.length - ejemplaresVisibles.length

  return (
    <Modal isOpen={Boolean(libro)} onClose={onClose} title="Ficha del libro" maxWidth="xl">
      <div className="space-y-5">
        {/* Cabecera bibliográfica */}
        <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-4 space-y-1.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-900 leading-snug">
                {libro.titulo}
              </h3>
              {libro.subtitulo && (
                <p className="text-xs text-slate-600 mt-0.5">
                  {libro.subtitulo}
                </p>
              )}
            </div>
            <span className="shrink-0 rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-800">
              {libro.categoria}
            </span>
          </div>
          <p className="text-xs font-medium text-violet-900">{libro.autores}</p>
        </div>

        {/* Metadatos editoriales */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
            <p className="text-slate-400">Editorial</p>
            <p className="font-medium text-slate-800 mt-0.5 truncate">
              {libro.editorial || '—'}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
            <p className="text-slate-400">Año</p>
            <p className="font-medium text-slate-800 mt-0.5">
              {libro.anio_publicacion ?? '—'}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
            <p className="text-slate-400">Edición</p>
            <p className="font-medium text-slate-800 mt-0.5 truncate">
              {libro.edicion || '—'}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
            <p className="text-slate-400">Páginas</p>
            <p className="font-medium text-slate-800 mt-0.5">
              {libro.no_paginas ?? '—'}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
            <p className="text-slate-400">ISBN-10</p>
            <p className="font-mono font-medium text-slate-800 mt-0.5 truncate">
              {libro.isbn_10 || '—'}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
            <p className="text-slate-400">ISBN-13</p>
            <p className="font-mono font-medium text-slate-800 mt-0.5 truncate">
              {libro.isbn_13 || '—'}
            </p>
          </div>
        </div>

        {/* Sinopsis */}
        {libro.descripcion && (
          <div>
            <p className="text-xs font-semibold text-slate-700 mb-1">
              Descripción
            </p>
            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
              {libro.descripcion}
            </p>
          </div>
        )}

        {/* Listado de ejemplares (solo lectura) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-violet-600" />
              <span>Ejemplares físicos ({ejemplares.length})</span>
            </h4>
          </div>

          {ejemplares.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-5 text-center text-xs text-slate-500">
              Este título aún no tiene ejemplares físicos registrados.
            </div>
          ) : (
            <div className="space-y-2">
              {ejemplaresVisibles.map((ejemplar) => (
                <div
                  key={ejemplar.id_ejemplar}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="rounded-md bg-violet-50 border border-violet-200 px-2 py-0.5 font-mono text-xs font-semibold text-violet-700">
                      {ejemplar.codigo_inventario}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {ejemplar.codigo_anaquel} · {ejemplar.no_nivel}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <StatusBadge tipo="fisico" valor={ejemplar.estado_fisico} />
                    <StatusBadge tipo="sistema" valor={ejemplar.estado_sistema} />
                  </div>
                </div>
              ))}

              {ejemplaresRestantes > 0 && (
                <p className="rounded-lg bg-slate-50 border border-dashed border-slate-200 px-3 py-2 text-center text-xs text-slate-500">
                  Y{' '}
                  <span className="font-semibold text-slate-700">
                    {ejemplaresRestantes}{' '}
                    {ejemplaresRestantes === 1 ? 'ejemplar más' : 'ejemplares más'}
                  </span>{' '}
                  en inventario. Usa{' '}
                  <span className="font-medium text-violet-700">
                    Gestionar en inventario
                  </span>{' '}
                  para ver todos.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Pie del modal con puente al Inventario físico */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Cerrar
          </button>
          <button
            type="button"
            onClick={() => onGestionarInventario(libro.id_libro)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-4 py-2 text-xs font-medium text-white hover:bg-violet-800 transition-colors cursor-pointer"
          >
            <span>Gestionar en inventario</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </Modal>
  )
}