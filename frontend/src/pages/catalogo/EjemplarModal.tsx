import { zodResolver } from '@hookform/resolvers/zod'
import { Barcode, Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Modal } from '../../components/ui/Modal'
import {
  ejemplarSchema,
  type EjemplarFormValues,
} from '../../schemas/catalogo.schema'
import type { Anaquel, Ejemplar, EstadoFisico, Libro, Nivel } from '../../types'

interface EjemplarModalProps {
  isOpen: boolean
  onClose: () => void
  ejemplarEditar: Ejemplar | null
  libroIdInicial?: number | null
  libros: Libro[]
  anaqueles: Anaquel[]
  niveles: Nivel[]
  onSubmit: (values: EjemplarFormValues) => Promise<void>
  isSubmitting: boolean
}

const ESTADOS_FISICOS: { value: EstadoFisico; label: string }[] = [
  { value: 'nuevo', label: 'Nuevo' },
  { value: 'bueno', label: 'Bueno' },
  { value: 'regular', label: 'Regular' },
  { value: 'deteriorado', label: 'Deteriorado' },
]

export function EjemplarModal({
  isOpen,
  onClose,
  ejemplarEditar,
  libroIdInicial,
  libros,
  anaqueles,
  niveles,
  onSubmit,
  isSubmitting,
}: EjemplarModalProps) {
  const esEdicion = Boolean(ejemplarEditar)
  const [anaquelId, setAnaquelId] = useState<number>(0)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<EjemplarFormValues>({
    resolver: zodResolver(ejemplarSchema),
    defaultValues: {
      libro_id: 0,
      estado_fisico: 'bueno',
      nivel_id: 0,
    },
  })

  useEffect(() => {
    if (!isOpen) return

    if (ejemplarEditar) {
      setAnaquelId(ejemplarEditar.id_anaquel)
      reset({
        libro_id: ejemplarEditar.libro_id,
        estado_fisico: ejemplarEditar.estado_fisico,
        nivel_id: ejemplarEditar.nivel_id,
      })
    } else {
      setAnaquelId(0)
      reset({
        libro_id: libroIdInicial ?? 0,
        estado_fisico: 'bueno',
        nivel_id: 0,
      })
    }
  }, [isOpen, ejemplarEditar, libroIdInicial, reset])

  const nivelesFiltrados = niveles.filter(
    (nivel) => nivel.anaquel_id === anaquelId,
  )

  const handleCambioAnaquel = (nuevoAnaquelId: number) => {
    setAnaquelId(nuevoAnaquelId)
    setValue('nivel_id', 0, { shouldValidate: false })
  }

  const selectClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400'

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={esEdicion ? 'Editar ejemplar' : 'Nuevo ejemplar'}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {/* Código de inventario automático o permanente */}
        <div className="rounded-xl border border-violet-200 bg-violet-50/70 px-3.5 py-2.5 flex items-center gap-2.5">
          <Barcode className="h-4 w-4 text-violet-700 shrink-0" />
          {esEdicion && ejemplarEditar ? (
            <div className="text-xs text-slate-700">
              <span className="font-mono font-semibold text-violet-800 mr-2">
                {ejemplarEditar.codigo_inventario}
              </span>
              <span className="text-slate-500">
                Código permanente de inventario
              </span>
            </div>
          ) : (
            <p className="text-xs text-violet-900">
              El código de inventario{' '}
              <span className="font-mono font-semibold">BIB-XXXXXX</span> se
              generará automáticamente al guardar.
            </p>
          )}
        </div>

        {/* Selector de libro */}
        <div>
          <label
            htmlFor="ejemplar_libro"
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Libro <span className="text-red-500">*</span>
          </label>
          <select
            id="ejemplar_libro"
            {...register('libro_id', { valueAsNumber: true })}
            className={selectClass}
          >
            <option value={0}>Selecciona un libro...</option>
            {libros.map((libro) => (
              <option key={libro.id_libro} value={libro.id_libro}>
                {libro.titulo} — {libro.autores}
              </option>
            ))}
          </select>
          {errors.libro_id && (
            <p className="text-xs text-red-600 mt-1">
              {errors.libro_id.message}
            </p>
          )}
        </div>

        {/* Selector de estado físico */}
        <div>
          <label
            htmlFor="ejemplar_estado_fisico"
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Estado físico <span className="text-red-500">*</span>
          </label>
          <select
            id="ejemplar_estado_fisico"
            {...register('estado_fisico')}
            className={selectClass}
          >
            {ESTADOS_FISICOS.map((estado) => (
              <option key={estado.value} value={estado.value}>
                {estado.label}
              </option>
            ))}
          </select>
          {errors.estado_fisico && (
            <p className="text-xs text-red-600 mt-1">
              {errors.estado_fisico.message}
            </p>
          )}
        </div>

        {/* Ubicación encadenada: Anaquel -> Nivel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="ejemplar_anaquel"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Anaquel <span className="text-red-500">*</span>
            </label>
            <select
              id="ejemplar_anaquel"
              value={anaquelId}
              onChange={(e) => handleCambioAnaquel(Number(e.target.value))}
              className={selectClass}
            >
              <option value={0}>Selecciona anaquel...</option>
              {anaqueles.map((anaquel) => (
                <option key={anaquel.id_anaquel} value={anaquel.id_anaquel}>
                  {anaquel.codigo} · {anaquel.descripcion}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ejemplar_nivel"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Nivel / Repisa <span className="text-red-500">*</span>
            </label>
            <select
              id="ejemplar_nivel"
              disabled={anaquelId === 0}
              {...register('nivel_id', { valueAsNumber: true })}
              className={selectClass}
            >
              <option value={0}>
                {anaquelId === 0
                  ? 'Elige un anaquel primero'
                  : 'Selecciona nivel...'}
              </option>
              {nivelesFiltrados.map((nivel) => (
                <option key={nivel.id_nivel} value={nivel.id_nivel}>
                  {nivel.no_nivel}
                </option>
              ))}
            </select>
            {errors.nivel_id && (
              <p className="text-xs text-red-600 mt-1">
                {errors.nivel_id.message}
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2 text-sm font-medium text-white hover:bg-violet-800 disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{esEdicion ? 'Guardar cambios' : 'Crear ejemplar'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}