import { useQuery } from '@tanstack/react-query'
import { CheckCircle2, Loader2, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { getApiErrorMessage } from './lib/api'
import { checkApiHealth } from './services/healthService'

export function App() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['health'],
    queryFn: checkApiHealth,
  })

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-xl shadow-sm border border-slate-200 p-8 space-y-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-800">
            Sistema de Biblioteca
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Verificación de conexión con el Backend
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
          {isLoading && (
            <div className="flex items-center gap-2 text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Consultando /api/health...</span>
            </div>
          )}

          {isError && (
            <div className="space-y-2 text-red-600">
              <div className="flex items-center gap-2 font-medium">
                <XCircle className="h-4 w-4 shrink-0" />
                <span>Sin conexión con el Backend</span>
              </div>
              <p className="text-xs text-red-500">
                {getApiErrorMessage(error)}
              </p>
            </div>
          )}

          {!isLoading && !isError && (
            <div className="space-y-2 text-emerald-700">
              <div className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Backend conectado correctamente</span>
              </div>
              <pre className="text-xs bg-white border border-slate-200 rounded p-2 overflow-x-auto text-slate-700">
                {JSON.stringify(data, null, 2)}
              </pre>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            className="flex-1 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 cursor-pointer"
          >
            Reintentar
          </button>
          <button
            type="button"
            onClick={() => toast.success('Notificaciones listas')}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Probar toast
          </button>
        </div>
      </div>
    </main>
  )
}

export default App