import { zodResolver } from '@hookform/resolvers/zod'
import { Layers, Loader2 } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Modal } from '../../components/ui/Modal'
import {
    actualizarNivelSchema,
    type CrearNivelFormValues,
    type ActualizarNivelFormValues,
} from '../../schemas/ubicacion.schema'
import type { Anaquel, Nivel } from '../../types'

interface NivelModalProps {
    isOpen: boolean
    onClose: () => void
    nivelEditar: Nivel | null
    anaquel: Anaquel | null
    onCrear: (Values: CrearNivelFormValues) => Promise<void>
    onActualizar: (values: ActualizarNivelFormValues) => Promise<void>
    isSubmitting: boolean
}

export function NivelModal({
    isOpen,
    onClose,
    nivelEditar,
    anaquel,
    onCrear,
    onActualizar,
    isSubmitting,
}: NivelModalProps) { 
    const esEdicion = Boolean(nivelEditar)

    const {
        register,
        handleSubmit,
        reset,
        formState: {errors},
    } = useForm<ActualizarNivelFormValues>({
        resolver: zodResolver(actualizarNivelSchema),
        defaultValues: {
            no_nivel: ''
        },
    })

    useEffect(() => {
        if (!isOpen) return

        reset({
            no_nivel: nivelEditar?.no_nivel ?? ''
        })
    }, [isOpen, nivelEditar, reset])
    
    const handleFormSubmit = async (values: ActualizarNivelFormValues) => {
        if (esEdicion) {
            await onActualizar(values)
        } else {
            if (!anaquel) return
            
            await onCrear({
                anaquel_id: anaquel.id_anaquel,
                no_nivel: values.no_nivel,
            })
        }
    }

    return (
        <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={esEdicion ? 'Editar nivel' : 'Nuevo nivel'}
        >
            <form 
                onSubmit={handleSubmit(handleFormSubmit)} 
                className="space-y-4" 
                noValidate
            >
                {/* Referencia visual fija del anaquel activo (no editable) */}
                {anaquel && (
                    <div className="rounded-lg border border-violet-200 bg-violet-50/70 px-3.5 py-2.5 flex items-center gap-2.5">
                        <span className="inline-flex items-center gap-1 rounded-md bg-violet-700 px-2 py-0.5 text-xs font-semibold text-white shrink-0">
                            <Layers className="h-3 w-3" />
                            {anaquel.codigo}
                        </span>
                        <span className="text-xs text-slate-700 truncate">
                            {anaquel.descripcion}
                        </span>
                    </div>
                )}

                <div>
                    <label 
                    htmlFor="no_nivel"
                    className="block text-sm font-medium text-slate-700 mb-1"
                    >
                        Número de Nivel
                    </label>
                    <input
                    id="no_nivel" 
                    type="text"
                    autoFocus
                    placeholder="Ej. NIV-01"
                    {...register('no_nivel')}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                    />
                    {errors.no_nivel && (
                        <p className="text-xs text-red-600 mt-1">
                            {errors.no_nivel.message}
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
                        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin"/>}
                        <span>{esEdicion ? 'Guardar Cambios' : 'Crear Nivel'}</span>
                    </button>
                </div>
            </form>
        </Modal>
    )
}
