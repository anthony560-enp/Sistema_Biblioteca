import { Loader2 } from 'lucide-react'
import { Modal } from './Modal'

interface ConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmText?: string
  isLoading?: boolean
}

export function ConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    confirmText = 'Eliminar',
    isLoading = false,
}: ConfirmDialogProps) {
    return (
        <Modal isOpen={isOpen} maxWidth="sm" onClose={onClose} title={title}>
            <p className="text-sm text-slate-600">{description}</p>
            <div className="mt-6 flex justify-end gap-2">
                <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
                >
                    Cancelar
                </button>
                <button
                type="button"
                onClick={onConfirm}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"

                >
                    {isLoading && <Loader2 className="h-4 w-4 animate-spin"/>}
                    {confirmText}
                </button>
            </div>
        </Modal>
    )
}
