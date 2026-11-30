// Estado de la suscripción a partir de la fecha de fin (YYYY-MM-DD)
// 'vencido' | 'por-vencer' (5 días o menos) | 'normal'
export const DIAS_AVISO = 5

export const diasRestantes = (fechaFinString) => {
  if (!fechaFinString) return null
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  const fechaFin = new Date(fechaFinString)
  if (isNaN(fechaFin.getTime())) return null
  return Math.ceil((fechaFin - hoy) / (1000 * 60 * 60 * 24))
}

export const getEstadoSuscripcion = (fechaFinString) => {
  const dias = diasRestantes(fechaFinString)
  if (dias === null) return 'normal'
  if (dias < 0) return 'vencido'
  if (dias <= DIAS_AVISO) return 'por-vencer'
  return 'normal'
}

// Timestamp de Firestore (o string) → 'YYYY-MM-DD'
export const toDateString = (value) => {
  if (!value) return ''
  if (typeof value === 'string') return value
  if (typeof value.toDate === 'function') return value.toDate().toISOString().split('T')[0]
  return ''
}

// 'YYYY-MM-DD' → 'DD-MM-YYYY'
export const formatearFecha = (fechaString) => {
  if (!fechaString) return ''
  const [y, m, d] = fechaString.split('-')
  return y && m && d ? `${d}-${m}-${y}` : ''
}
