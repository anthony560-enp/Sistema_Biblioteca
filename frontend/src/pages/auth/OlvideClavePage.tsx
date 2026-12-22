import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, KeyRound, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { getApiErrorMessage } from '../../lib/api'
import {
  olvideClaveSchema,
  type OlvideClaveFormValues,
} from '../../schemas/auth.schema'
import { authService } from '../../services/authService'

export function OlvideClavePage() {
  const [mensajeEnviado, setMensajeEnviado] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OlvideClaveFormValues>({
    resolver: zodResolver(olvideClaveSchema),
    defaultValues: { correo: '' },
  })

  const onSubmit = async (values: OlvideClaveFormValues) => {
    try {
      const data = await authService.olvideClave(values)
      setMensajeEnviado(data.mensaje)
      toast.success('Solicitud procesada')
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="h-12 w-12 rounded-xl bg-slate-900 text-white flex items-center justify-center mb-3">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Recuperar contraseña
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Ingresa tu correo registrado para generar un token de recuperación
          </p>
        </div>

        {mensajeEnviado ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              {mensajeEnviado}
            </div>
            <Link
              to="/restablecer-clave"
              className="block w-full text-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Ya tengo mi token
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            noValidate
          >
            <div>
              <label
                htmlFor="correo"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Correo electrónico
              </label>
              <input
                id="correo"
                type="email"
                placeholder="usuario@biblioteca.edu"
                {...register('correo')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              {errors.correo && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.correo.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Enviar instrucciones</span>
            </button>
          </form>
        )}

        <div className="mt-6 flex items-center justify-between text-sm">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al login
          </Link>
          <Link
            to="/restablecer-clave"
            className="text-slate-600 hover:text-slate-900 underline underline-offset-4"
          >
            Ingresar token
          </Link>
        </div>
      </div>
    </main>
  )
}