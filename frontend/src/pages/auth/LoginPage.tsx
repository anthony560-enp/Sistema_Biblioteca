import { zodResolver } from '@hookform/resolvers/zod'
import { BookOpen, Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../../context/AuthContext'
import { getApiErrorMessage } from '../../lib/api'
import { getDefaultRouteByRole } from '../../lib/routes'
import { loginSchema, type LoginFormValues } from '../../schemas/auth.schema'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identificador: '',
      clave: '',
    },
  })

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const data = await login(values)
      toast.success(data.mensaje)

      if (data.usuario.cambiar_clave) {
        toast.info('Debes actualizar tu contraseña temporal para continuar')
        navigate('/perfil', { replace: true })
        return
      }

      navigate(getDefaultRouteByRole(data.usuario.rol), { replace: true })
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="h-12 w-12 rounded-xl bg-slate-900 text-white flex items-center justify-center mb-3">
            <BookOpen className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Sistema de Biblioteca
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Ingresa con tu usuario o correo institucional
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="identificador"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Usuario o correo
            </label>
            <input
              id="identificador"
              type="text"
              autoComplete="username"
              placeholder="ejemplo@biblioteca.edu"
              {...register('identificador')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
            {errors.identificador && (
              <p className="text-xs text-red-600 mt-1">
                {errors.identificador.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="clave"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Contraseña
            </label>
            <input
              id="clave"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              {...register('clave')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
            {errors.clave && (
              <p className="text-xs text-red-600 mt-1">{errors.clave.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{isSubmitting ? 'Ingresando...' : 'Iniciar sesión'}</span>
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/olvide-clave"
            className="text-sm text-slate-600 hover:text-slate-900 underline underline-offset-4"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
      </div>
    </main>
  )
}