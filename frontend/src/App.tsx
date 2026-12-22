import { Navigate, Route, Routes } from 'react-router-dom'
import {
  ProtectedRoute,
  PublicOnlyRoute,
} from './components/auth/RouteGuards'
import { AppLayout } from './components/layout/AppLayout'
import { useAuth } from './context/AuthContext'
import { getDefaultRouteByRole } from './lib/routes'
import { LoginPage } from './pages/auth/LoginPage'
import { OlvideClavePage } from './pages/auth/OlvideClavePage'
import { RestablecerClavePage } from './pages/auth/RestablecerClavePage'
import { PerfilPage } from './pages/perfil/PerfilPage'
import { PlaceholderPage } from './pages/PlaceholderPage'

function RootRedirect() {
  const { usuario, isAuthenticated, isLoading } = useAuth()

  if (isLoading) return null

  if (!isAuthenticated || !usuario) {
    return <Navigate to="/login" replace />
  }

  if (usuario.cambiar_clave) {
    return <Navigate to="/perfil" replace />
  }

  return <Navigate to={getDefaultRouteByRole(usuario.rol)} replace />
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      {/* Rutas públicas (solo sin sesión activa) */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/olvide-clave" element={<OlvideClavePage />} />
        <Route path="/restablecer-clave" element={<RestablecerClavePage />} />
      </Route>

      {/* Perfil accesible para todos los roles, incluso con cambiar_clave pendiente */}
      <Route element={<ProtectedRoute allowPasswordChangePending />}>
        <Route element={<AppLayout />}>
          <Route path="/perfil" element={<PerfilPage />} />
        </Route>
      </Route>

      {/* Rutas de operación: administrador y encargado */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['administrador', 'encargado']} />
        }
      >
        <Route element={<AppLayout />}>
          <Route
            path="/dashboard"
            element={
              <PlaceholderPage
                modulo="Módulo 6"
                titulo="Dashboard de Estadísticas"
                descripcion="Métricas generales de préstamos, inventario y actividad de la biblioteca."
              />
            }
          />
          <Route
            path="/prestamos"
            element={
              <PlaceholderPage
                modulo="Módulo 5"
                titulo="Préstamos, Devoluciones y Renovaciones"
                descripcion="Mostrador para registro multi-ejemplar, devoluciones y renovaciones."
              />
            }
          />
          <Route
            path="/libros"
            element={
              <PlaceholderPage
                modulo="Módulo 3"
                titulo="Libros y Ejemplares"
                descripcion="Gestión del catálogo bibliográfico e inventario físico por estado."
              />
            }
          />
          <Route
            path="/anaqueles"
            element={
              <PlaceholderPage
                modulo="Módulo 3"
                titulo="Anaqueles y Niveles"
                descripcion="Organización física de ubicaciones dentro de la biblioteca."
              />
            }
          />
          <Route
            path="/usuarios"
            element={
              <PlaceholderPage
                modulo="Módulo 4"
                titulo="Usuarios y Lectores"
                descripcion="Administración de cuentas y consulta de lectores registrados."
              />
            }
          />
        </Route>
      </Route>

      {/* Rutas exclusivas de administrador */}
      <Route element={<ProtectedRoute allowedRoles={['administrador']} />}>
        <Route element={<AppLayout />}>
          <Route
            path="/configuraciones"
            element={
              <PlaceholderPage
                modulo="Módulo 4"
                titulo="Configuraciones Globales"
                descripcion="Parámetros del sistema: días de préstamo, máximo de libros y renovaciones."
              />
            }
          />
        </Route>
      </Route>

      {/* Rutas de autoservicio para lectores */}
      <Route element={<ProtectedRoute allowedRoles={['lector']} />}>
        <Route element={<AppLayout />}>
          <Route
            path="/catalogo"
            element={
              <PlaceholderPage
                modulo="Módulo 3"
                titulo="Catálogo Disponible"
                descripcion="Consulta los libros y ejemplares disponibles en la biblioteca."
              />
            }
          />
          <Route
            path="/mis-prestamos"
            element={
              <PlaceholderPage
                modulo="Módulo 5"
                titulo="Mis Préstamos"
                descripcion="Consulta tus préstamos activos, vencimientos y renovaciones disponibles."
              />
            }
          />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App