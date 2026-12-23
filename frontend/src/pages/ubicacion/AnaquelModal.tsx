import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Modal } from '../../components/ui/Modal'
import {
  anaquelSchema,
  type AnaquelFormValues,
} from '../../schemas/ubicacion.schema'
import type { Anaquel } from '../../types'

interface AnaquelModalProps {
  isOpen: boolean
  onClose: () => void
  anaquelEditar: Anaquel | null
  onSubmit: (values: AnaquelFormValues) => Promise<void>
  isSubmitting: boolean
}

export function AnaquelModal({
  isOpen,
  onClose,
  anaquelEditar,
  onSubmit,
  isSubmitting,
}: AnaquelModalProps) {
  const esEdicion = Boolean(anaquelEditar)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AnaquelFormValues>({
    resolver: zodResolver(anaquelSchema),
    defaultValues: {
      codigo: '',
      descripcion: '',
    },
  })

  useEffect(() => {
    if (!isOpen) return

    reset({
      codigo: anaquelEditar?.codigo ?? '',
      descripcion: anaquelEditar?.descripcion ?? '',
    })
  }, [isOpen, anaquelEditar, reset])

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={esEdicion ? 'Editar anaquel' : 'Nuevo anaquel'}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="codigo_anaquel"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            Código
          </label>
          <input
            id="codigo_anaquel"
            type="text"
            placeholder="Ej. A-01"
            {...register('codigo')}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
          />
          {errors.codigo && (
            <p className="text-xs text-red-600 mt-1">{errors.codigo.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="descripcion_anaquel"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            Descripción
          </label>
          <textarea
            id="descripcion_anaquel"
            rows={3}
            placeholder="Ej. Literatura latinoamericana y clásicos"
            {...register('descripcion')}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
          />
          {errors.descripcion && (
            <p className="text-xs text-red-600 mt-1">
              {errors.descripcion.message}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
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
            <span>{esEdicion ? 'Guardar cambios' : 'Crear anaquel'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}