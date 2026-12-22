import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { getApiErrorMessage } from '../../lib/api'
import {
  restablecerClaveSchema,
  type RestablecerClaveFormValues,
} from '../../schemas/auth.schema'
import { authService } from '../../services/authService'

export function RestablecerClavePage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RestablecerClaveFormValues>({
    resolver: zodResolver(restablecerClaveSchema),
    defaultValues: {
      token: searchParams.get('token') ?? '',
      clave_nueva: '',
      confirmar_clave: '',
    },
  })

  const onSubmit = async (values: RestablecerClaveFormValues) => {
    try {
      const data = await authService.restablecerClave({
        token: values.token,
        clave_nueva: values.clave_nueva,
      })
      toast.success(data.mensaje)
      navigate('/login', { replace: true })
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="h-12 w-12 rounded-xl bg-slate-900 text-white flex items-center justify-center mb-3">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Restablecer contraseña
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Pega el token de recuperación y define tu nueva contraseña
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="token"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Token de recuperación
            </label>
            <input
              id="token"
              type="text"
              placeholder="Pega aquí el token recibido"
              {...register('token')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 font-mono focus:border-slate-900 focus:outline-none"
            />
            {errors.token && (
              <p className="text-xs text-red-600 mt-1">
                {errors.token.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="clave_nueva"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Nueva contraseña
            </label>
            <input
              id="clave_nueva"
              type="password"
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres"
              {...register('clave_nueva')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
            {errors.clave_nueva && (
              <p className="text-xs text-red-600 mt-1">
                {errors.clave_nueva.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="confirmar_clave"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Confirmar nueva contraseña
            </label>
            <input
              id="confirmar_clave"
              type="password"
              autoComplete="new-password"
              placeholder="Repite tu nueva contraseña"
              {...register('confirmar_clave')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
            {errors.confirmar_clave && (
              <p className="text-xs text-red-600 mt-1">
                {errors.confirmar_clave.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Guardar nueva contraseña</span>
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al login
          </Link>
        </div>
      </div>
    </main>
  )
}