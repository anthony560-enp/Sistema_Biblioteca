import { BookOpen, CheckCircle2, Clock, MapPin } from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import type { Libro } from '../../types'

export interface UbicacionAgrupada {
  clave: string
  codigo_anaquel: string
  no_nivel: string
  disponibles: number
}

export interface LibroCatalogo {
  libro: Libro
  disponibles: number
  totalesActivos: number
  ubicaciones: UbicacionAgrupada[]
}

interface CatalogoDetalleModalProps {
  item: LibroCatalogo | null
  onClose: () => void
}

export function CatalogoDetalleModal({
  item,
  onClose,
}: CatalogoDetalleModalProps) {
  if (!item) return null

  const { libro, disponibles, ubicaciones } = item
  const hayDisponibles = disponibles > 0

  return (
    <Modal
      isOpen={Boolean(item)}
      onClose={onClose}
      title="Ficha bibliográfica"
      maxWidth="xl"
    >
      <div className="space-y-5">
        {/* Bloque 1: Cabecera bibliográfica */}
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

        {/* Bloque 2: Disponibilidad y ubicación en estantería abierta */}
        {hayDisponibles ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>
                Disponible en estantería · {disponibles}{' '}
                {disponibles === 1 ? 'ejemplar' : 'ejemplares'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ubicaciones.map((ubicacion) => (
                <div
                  key={ubicacion.clave}
                  className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200/80 bg-white px-3 py-2 text-xs"
                >
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                    <MapPin className="h-3.5 w-3.5 text-violet-600 shrink-0" />
                    {ubicacion.codigo_anaquel} · {ubicacion.no_nivel}
                  </span>
                  <span className="text-[11px] font-medium text-emerald-700">
                    {ubicacion.disponibles}{' '}
                    {ubicacion.disponibles === 1 ? 'copia' : 'copias'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 px-3.5 py-3 flex items-start gap-2.5 text-xs text-amber-900">
            <Clock className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">No disponible por el momento</p>
              <p className="text-amber-800/90 mt-0.5">
                Todas las copias de este título se encuentran actualmente en
                préstamo o en revisión.
              </p>
            </div>
          </div>
        )}

        {/* Bloque 3: Metadatos editoriales */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
            <p className="text-slate-400">Editorial</p>
            <p className="font-medium text-slate-800 mt-0.5 truncate">
              {libro.editorial || 'No disponible'}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
            <p className="text-slate-400">Año</p>
            <p className="font-medium text-slate-800 mt-0.5">
              {libro.anio_publicacion ?? 'No disponible'}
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

        {/* Bloque 4: Sinopsis */}
        {libro.descripcion && (
          <div>
            <p className="text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-violet-600" />
              <span>Descripción</span>
            </p>
            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
              {libro.descripcion}
            </p>
          </div>
        )}

        {/* Bloque 5: Pie de cierre (solo lectura) */}
        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-violet-700 px-4 py-2 text-xs font-medium text-white hover:bg-violet-800 transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </Modal>
  )
}