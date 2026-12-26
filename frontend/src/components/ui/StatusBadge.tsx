import type { EstadoFisico, EstadoSistema } from '../../types'

interface BadgeStyle {
  label: string
  classes: string
  dotClass: string
}

const ESTADO_SISTEMA_STYLES: Record<EstadoSistema, BadgeStyle> = {
  disponible: {
    label: 'Disponible',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  prestado: {
    label: 'Prestado',
    classes: 'bg-violet-50 text-violet-700 border-violet-200',
    dotClass: 'bg-violet-500',
  },
  'en mantenimiento': {
    label: 'En mantenimiento',
    classes: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  perdido: {
    label: 'Perdido',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
  },
  'dado de baja': {
    label: 'Dado de baja',
    classes: 'bg-slate-100 text-slate-600 border-slate-200',
    dotClass: 'bg-slate-400',
  },
}

const ESTADO_FISICO_STYLES: Record<EstadoFisico, BadgeStyle> = {
    nuevo: {
        label: 'Nuevo',
        classes: 'bg-sky-50 text-sky-700 border-sky-200',
        dotClass: 'bg-sky-500',
    },
    bueno: {
        label: 'Bueno',
        classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dotClass: 'bg-emerald-500',
    },
    regular: {
        label: 'Regular',
        classes: 'bg-amber-50 text-amber-700 border-amber-200',
        dotClass: 'bg-amber-500'
    },
    deteriorado: {
        label: 'Deteriorado',
        classes: 'bg-rose-50 text-rose-700 border-rose-200',
        dotClass: 'bg-rose-500',
    }
}

type StatusBadgeProps =
  | { tipo: 'sistema'; valor: EstadoSistema }
  | { tipo: 'fisico'; valor: EstadoFisico }

export function StatusBadge(props: StatusBadgeProps) {
  const estilo =
    props.tipo === 'sistema'
      ? ESTADO_SISTEMA_STYLES[props.valor]
      : ESTADO_FISICO_STYLES[props.valor]

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${estilo.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${estilo.dotClass}`} />
      <span>{estilo.label}</span>
    </span>
  )
}