interface PlaceholderPageProps {
  titulo: string
  descripcion: string
  modulo: string
}

export function PlaceholderPage({
  titulo,
  descripcion,
  modulo,
}: PlaceholderPageProps) {
  return (
    <div className="space-y-4">
      <div>
        <span className="inline-block rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700">
          {modulo}
        </span>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">{titulo}</h1>
        <p className="text-sm text-slate-500 mt-1">{descripcion}</p>
      </div>

      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        Vista preparada y protegida por rol. Su implementación corresponde al{' '}
        <strong className="text-slate-700">{modulo}</strong>.
      </div>
    </div>
  )
}