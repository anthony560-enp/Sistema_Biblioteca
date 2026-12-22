import { Loader2 } from 'lucide-react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getDefaultRouteByRole } from '../../lib/routes'
import type { Rol } from '../../types'

function FullScreenLoader() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="flex items-center gap-2 text-slate-600 text-sm">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Verificando sesión...</span>
      </div>
    </div>
  )
}

export function PublicOnlyRoute() {
  const { usuario, isAuthenticated, isLoading } = useAuth()

  if (isLoading) return <FullScreenLoader />

  if (isAuthenticated && usuario) {
    const destino = usuario.cambiar_clave
      ? '/perfil'
      : getDefaultRouteByRole(usuario.rol)
    return <Navigate to={destino} replace />
  }

  return <Outlet />
}

interface ProtectedRouteProps {
  allowedRoles?: Rol[]
  allowPasswordChangePending?: boolean
}

export function ProtectedRoute({
  allowedRoles,
  allowPasswordChangePending = false,
}: ProtectedRouteProps) {
  const { usuario, isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <FullScreenLoader />

  if (!isAuthenticated || !usuario) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (usuario.cambiar_clave && !allowPasswordChangePending) {
    return <Navigate to="/perfil" replace />
  }

  if (allowedRoles && !allowedRoles.includes(usuario.rol)) {
    return <Navigate to={getDefaultRouteByRole(usuario.rol)} replace />
  }

  return <Outlet />
}