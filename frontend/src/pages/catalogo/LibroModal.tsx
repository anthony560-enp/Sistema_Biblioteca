import { zodResolver } from '@hookform/resolvers/zod'
import { Ban, Check, Loader2 } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Modal } from '../../components/ui/Modal'
import {
  libroFormSchema,
  type LibroFormInput,
  type LibroFormValues,
} from '../../schemas/catalogo.schema'
import type { Libro } from '../../types'

interface LibroModalProps {
  isOpen: boolean
  onClose: () => void
  libroEditar: Libro | null
  onSubmit: (values: LibroFormValues) => Promise<void>
  isSubmitting: boolean
}

const parseOptionalNumber = (value: string) =>
  value === '' || value === null || value === undefined ? null : Number(value)

function InputNoDisponibleButton({
  checked,
  onChange,
  campo,
}: {
  checked: boolean,
  onChange: (checked: boolean) => void
  campo: string
}) {
  const textoAyuda = checked
  ? `Habilitar ${campo}`
  : `Marcar ${campo} como no disponible`
  
  return (
    <button
    type="button"
    aria-checked={checked}
    aria-label={textoAyuda}
    title={textoAyuda}
    onClick={() => onChange(!checked)}
    className={`absolute right-1.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-md border transition-colors cursor-pointer ${
        checked
          ? 'border-violet-700 bg-violet-700 text-white shadow-2xs hover:bg-violet-800'
          : 'border-slate-200 bg-slate-50 text-slate-400 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700'
      }`}
    >
      {checked ? (
        <Check className="h-3.5 w-3.5 stroke-[2.75]" />
      ) : (
        <Ban className="h-3.5 w-3.5" />
      )}
    </button>
  )
}

export function LibroModal({
  isOpen,
  onClose,
  libroEditar,
  onSubmit,
  isSubmitting,
}: LibroModalProps) {
  const esEdicion = Boolean(libroEditar)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<LibroFormInput>({
    resolver: zodResolver(libroFormSchema),
    defaultValues: {
      titulo: '',
      subtitulo: '',
      autores: '',
      categoria: '',
      editorial: '',
      edicion: '',
      anio_publicacion: null,
      no_paginas: null,
      isbn_10: '',
      isbn_13: '',
      descripcion: '',
      sin_editorial: false,
      sin_anio_publicacion: false
    },
  })

  const sinEditorial = watch('sin_editorial')
  const sinAnio = watch('sin_anio_publicacion')

  useEffect(() => {
    if (!isOpen) return

    reset({
      titulo: libroEditar?.titulo ?? '',
      subtitulo: libroEditar?.subtitulo ?? '',
      autores: libroEditar?.autores ?? '',
      categoria: libroEditar?.categoria ?? '',
      editorial: libroEditar?.editorial ?? '',
      edicion: libroEditar?.edicion ?? '',
      anio_publicacion: libroEditar?.anio_publicacion ?? null,
      no_paginas: libroEditar?.no_paginas ?? null,
      isbn_10: libroEditar?.isbn_10 ?? '',
      isbn_13: libroEditar?.isbn_13 ?? '',
      descripcion: libroEditar?.descripcion ?? '',
      sin_editorial: Boolean(libroEditar && !libroEditar.editorial),
      sin_anio_publicacion: Boolean(
        libroEditar && libroEditar.anio_publicacion === null,
      ),
    })
  }, [isOpen, libroEditar, reset])

  const handleToggleSinEditorial = (checked: boolean) => {
    setValue('sin_editorial', checked)
    if (checked) {
      setValue('editorial', '')
      clearErrors('editorial')
    }
  }

  const handleToggleSinAnio = (checked: boolean) => {
    setValue('sin_anio_publicacion', checked)
    if (checked) {
      setValue('anio_publicacion', null)
      clearErrors('anio_publicacion')
    }
  }

  const handleFormSubmit = async (values: LibroFormInput) => {
    const { sin_editorial, sin_anio_publicacion, ...datos } = values
    await onSubmit({
      ...datos,
      editorial: sin_editorial ? '' : datos.editorial,
      anio_publicacion: sin_anio_publicacion ? null : datos.anio_publicacion,
    }) 
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed'

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={esEdicion ? 'Editar libro' : 'Nuevo libro'}
      maxWidth="lg"
    >
      <form
        onSubmit={handleSubmit(handleFormSubmit)}
        className="space-y-4 max-h-[75vh] overflow-y-auto pr-1"
        noValidate
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label
              htmlFor="libro_titulo"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Título <span className="text-red-500">*</span>
            </label>
            <input
              id="libro_titulo"
              type="text"
              autoFocus
              placeholder="Ej. Cien años de soledad"
              {...register('titulo')}
              className={inputClass}
            />
            {errors.titulo && (
              <p className="text-xs text-red-600 mt-1">
                {errors.titulo.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="libro_subtitulo"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Subtítulo
            </label>
            <input
              id="libro_subtitulo"
              type="text"
              placeholder="Opcional"
              {...register('subtitulo')}
              className={inputClass}
            />
            {errors.subtitulo && (
              <p className="text-xs text-red-600 mt-1">
                {errors.subtitulo.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="libro_autores"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Autor(es) <span className="text-red-500">*</span>
            </label>
            <input
              id="libro_autores"
              type="text"
              placeholder="Ej. Gabriel García Márquez"
              {...register('autores')}
              className={inputClass}
            />
            {errors.autores && (
              <p className="text-xs text-red-600 mt-1">
                {errors.autores.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="libro_categoria"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Categoría <span className="text-red-500">*</span>
            </label>
            <input
              id="libro_categoria"
              type="text"
              placeholder="Ej. Novela, Tecnología..."
              {...register('categoria')}
              className={inputClass}
            />
            {errors.categoria && (
              <p className="text-xs text-red-600 mt-1">
                {errors.categoria.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="libro_editorial"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Editorial {!sinEditorial && <span className="text-red-500">*</span>}
            </label>
            <div className="relative">
              <input
                id="libro_editorial"
                type="text"
                disabled={sinEditorial}
                placeholder={
                  sinEditorial ? 'No disponible / ilegible' : 'Ej. Diana, Sudamericana'
                }
                {...register('editorial')}
                className={`${inputClass} pr-10`}
              />
              <InputNoDisponibleButton
                checked={sinEditorial}
                onChange={handleToggleSinEditorial}
                campo="editorial"
              />
            </div>
            {errors.editorial && (
              <p className="text-xs text-red-600 mt-1">{errors.editorial.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="libro_edicion"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Edición
            </label>
            <input
              id="libro_edicion"
              type="text"
              placeholder="Ej. 1ra edición"
              {...register('edicion')}
              className={inputClass}
            />
          </div>

          {/* Año de publicación */}
          <div>
            <label
              htmlFor="libro_anio"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Año de publicación {!sinAnio && <span className="text-red-500">*</span>}
            </label>
            <div className="relative">
              <input
                id="libro_anio"
                type="number"
                disabled={sinAnio}
                placeholder={sinAnio ? 'No disponible / ilegible' : 'Ej. 1967'}
                {...register('anio_publicacion', {
                  setValueAs: parseOptionalNumber,
                })}
                className={`${inputClass} pr-10 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
              />
              <InputNoDisponibleButton
                checked={sinAnio}
                onChange={handleToggleSinAnio}
                campo="año de publicación"
              />
            </div>
            {errors.anio_publicacion && (
              <p className="text-xs text-red-600 mt-1">
                {errors.anio_publicacion.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="libro_paginas"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Número de páginas
            </label>
            <input
              id="libro_paginas"
              type="number"
              placeholder="Ej. 471"
              {...register('no_paginas', {
                setValueAs: parseOptionalNumber,
              })}
              className={inputClass}
            />
            {errors.no_paginas && (
              <p className="text-xs text-red-600 mt-1">
                {errors.no_paginas.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="libro_isbn10"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              ISBN-10
            </label>
            <input
              id="libro_isbn10"
              type="text"
              placeholder="Opcional"
              {...register('isbn_10')}
              className={`${inputClass} font-mono`}
            />
          </div>

          <div>
            <label
              htmlFor="libro_isbn13"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              ISBN-13
            </label>
            <input
              id="libro_isbn13"
              type="text"
              placeholder="Ej. 978-0307474728"
              {...register('isbn_13')}
              className={`${inputClass} font-mono`}
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="libro_descripcion"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Descripción
            </label>
            <textarea
              id="libro_descripcion"
              rows={3}
              placeholder="Sinopsis o notas bibliográficas..."
              {...register('descripcion')}
              className={inputClass}
            />
            {errors.descripcion && (
              <p className="text-xs text-red-600 mt-1">
                {errors.descripcion.message}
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
            <span>{esEdicion ? 'Guardar cambios' : 'Crear libro'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}