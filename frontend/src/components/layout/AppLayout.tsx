import {
  BookMarked,
  BookOpen,
  BookmarkCheck,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  User,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../../context/AuthContext'
import type { Rol } from '../../types'

interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  roles: Rol[]
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    icon: LayoutDashboard,
    roles: ['administrador', 'encargado'],
  },
  {
    label: 'Préstamos',
    to: '/prestamos',
    icon: BookmarkCheck,
    roles: ['administrador', 'encargado'],
  },
  {
    label: 'Libros y Ejemplares',
    to: '/libros',
    icon: BookOpen,
    roles: ['administrador', 'encargado'],
  },
  {
    label: 'Anaqueles y Niveles',
    to: '/anaqueles',
    icon: Layers,
    roles: ['administrador', 'encargado'],
  },
  {
    label: 'Usuarios',
    to: '/usuarios',
    icon: Users,
    roles: ['administrador', 'encargado'],
  },
  {
    label: 'Configuraciones',
    to: '/configuraciones',
    icon: Settings,
    roles: ['administrador'],
  },
  {
    label: 'Catálogo',
    to: '/catalogo',
    icon: BookMarked,
    roles: ['lector'],
  },
  {
    label: 'Mis Préstamos',
    to: '/mis-prestamos',
    icon: BookmarkCheck,
    roles: ['lector'],
  },
  {
    label: 'Mi Perfil',
    to: '/perfil',
    icon: User,
    roles: ['administrador', 'encargado', 'lector'],
  },
]

export function AppLayout() {
  const { usuario, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (!usuario) return null

  const itemsVisibles = NAV_ITEMS.filter((item) => {
    if (usuario.cambiar_clave) {
      return item.to === '/perfil'
    }
    return item.roles.includes(usuario.rol)
  })

  const nombreCorto = `${usuario.nombre} ${usuario.ap_paterno}`

  const handleLogout = () => {
    logout()
    toast.info('Sesión cerrada')
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-violet-950 text-violet-50 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-violet-900/80">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-violet-600 text-white flex items-center justify-center">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="font-semibold tracking-tight text-sm">
              Sistema Biblioteca
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white cursor-pointer"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {itemsVisibles.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white text-violet-950 shadow-sm'
                      : 'text-violet-200 hover:bg-violet-900/70 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="p-4 border-t border-violet-900/80 space-y-3">
          <div className="px-1">
            <p className="text-sm font-medium text-white truncate">
              {nombreCorto}
            </p>
            <p className="text-xs text-violet-300 capitalize">{usuario.rol}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-lg border border-violet-800 px-3 py-2 text-xs font-medium text-violet-100 hover:bg-violet-900 hover:text-white cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Abrir menú"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden lg:block text-sm text-slate-500">
            Bienvenido,{' '}
            <span className="font-medium text-slate-800">{nombreCorto}</span>
          </div>

          <span className="inline-flex items-center rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700 border border-violet-200 capitalize">
            {usuario.rol}
          </span>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}