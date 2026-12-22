import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useAuth } from '../../context/AuthContext'
import { getApiErrorMessage } from '../../lib/api'
import {
  actualizarPerfilSchema,
  cambiarClaveSchema,
  type ActualizarPerfilFormValues,
  type CambiarClaveFormValues,
} from '../../schemas/auth.schema'
import { authService } from '../../services/authService'

export function PerfilPage() {
  const { usuario, setUsuarioLocal, refreshPerfil } = useAuth()

  const perfilForm = useForm<ActualizarPerfilFormValues>({
    resolver: zodResolver(actualizarPerfilSchema),
    defaultValues: {
      nombre_usuario: usuario?.nombre_usuario ?? '',
      correo: usuario?.correo ?? '',
      telefono: usuario?.telefono ?? '',
    },
  })

  const claveForm = useForm<CambiarClaveFormValues>({
    resolver: zodResolver(cambiarClaveSchema),
    defaultValues: {
      clave_actual: '',
      clave_nueva: '',
      confirmar_clave: '',
    },
  })

  useEffect(() => {
    if (usuario) {
      perfilForm.reset({
        nombre_usuario: usuario.nombre_usuario,
        correo: usuario.correo,
        telefono: usuario.telefono ?? '',
      })
    }
  }, [usuario, perfilForm])

  if (!usuario) return null

  const nombreCompleto = [
    usuario.nombre,
    usuario.ap_paterno,
    usuario.ap_materno,
  ]
    .filter(Boolean)
    .join(' ')

  const onActualizarPerfil = async (values: ActualizarPerfilFormValues) => {
    try {
      const actualizado = await authService.actualizarPerfil({
        nombre_usuario: values.nombre_usuario,
        correo: values.correo,
        telefono: values.telefono?.trim() || null,
      })
      setUsuarioLocal(actualizado)
      toast.success('Perfil actualizado correctamente')
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  const onCambiarClave = async (values: CambiarClaveFormValues) => {
    try {
      const data = await authService.cambiarClave({
        clave_actual: values.clave_actual,
        clave_nueva: values.clave_nueva,
      })
      await refreshPerfil()
      claveForm.reset()
      toast.success(data.mensaje)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mi Perfil</h1>
        <p className="text-sm text-slate-500 mt-1">
          Administra tus datos de contacto y la seguridad de tu cuenta
        </p>
      </div>

      {usuario.cambiar_clave && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-amber-900">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-amber-600" />
          <div className="text-sm">
            <p className="font-semibold">Cambio de contraseña obligatorio</p>
            <p className="mt-0.5 text-amber-800">
              Tu cuenta tiene una contraseña temporal activa. Actualízala en la
              sección de seguridad para desbloquear el resto del sistema.
            </p>
          </div>
        </div>
      )}

      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-4">
          Información institucional
        </h2>
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <dt className="text-slate-500">Nombre completo</dt>
            <dd className="font-medium text-slate-900 mt-0.5">
              {nombreCompleto}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Matrícula</dt>
            <dd className="font-medium text-slate-900 mt-0.5">
              {usuario.matricula || 'No asignada'}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Rol</dt>
            <dd className="font-medium text-slate-900 mt-0.5 capitalize">
              {usuario.rol}
            </dd>
          </div>
        </dl>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Datos de cuenta
          </h2>
          <form
            onSubmit={perfilForm.handleSubmit(onActualizarPerfil)}
            className="space-y-4"
            noValidate
          >
            <div>
              <label
                htmlFor="nombre_usuario"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Nombre de usuario
              </label>
              <input
                id="nombre_usuario"
                type="text"
                {...perfilForm.register('nombre_usuario')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              {perfilForm.formState.errors.nombre_usuario && (
                <p className="text-xs text-red-600 mt-1">
                  {perfilForm.formState.errors.nombre_usuario.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="correo_perfil"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Correo electrónico
              </label>
              <input
                id="correo_perfil"
                type="email"
                {...perfilForm.register('correo')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              {perfilForm.formState.errors.correo && (
                <p className="text-xs text-red-600 mt-1">
                  {perfilForm.formState.errors.correo.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="telefono"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Teléfono (opcional)
              </label>
              <input
                id="telefono"
                type="tel"
                {...perfilForm.register('telefono')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={perfilForm.formState.isSubmitting}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer"
            >
              {perfilForm.formState.isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              <span>Guardar cambios</span>
            </button>
          </form>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Cambiar contraseña
          </h2>
          <form
            onSubmit={claveForm.handleSubmit(onCambiarClave)}
            className="space-y-4"
            noValidate
          >
            <div>
              <label
                htmlFor="clave_actual"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Contraseña actual
              </label>
              <input
                id="clave_actual"
                type="password"
                autoComplete="current-password"
                {...claveForm.register('clave_actual')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              {claveForm.formState.errors.clave_actual && (
                <p className="text-xs text-red-600 mt-1">
                  {claveForm.formState.errors.clave_actual.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="clave_nueva_perfil"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Nueva contraseña
              </label>
              <input
                id="clave_nueva_perfil"
                type="password"
                autoComplete="new-password"
                {...claveForm.register('clave_nueva')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              {claveForm.formState.errors.clave_nueva && (
                <p className="text-xs text-red-600 mt-1">
                  {claveForm.formState.errors.clave_nueva.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmar_clave_perfil"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Confirmar nueva contraseña
              </label>
              <input
                id="confirmar_clave_perfil"
                type="password"
                autoComplete="new-password"
                {...claveForm.register('confirmar_clave')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              {claveForm.formState.errors.confirmar_clave && (
                <p className="text-xs text-red-600 mt-1">
                  {claveForm.formState.errors.confirmar_clave.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={claveForm.formState.isSubmitting}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer"
            >
              {claveForm.formState.isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              <span>Actualizar contraseña</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}