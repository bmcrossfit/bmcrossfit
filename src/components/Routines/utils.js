import { withoutUid } from '../../context/routineConstants'

// Minúsculas y sin tildes, para búsquedas
export const normalizeText = (s = '') =>
    s.toString().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim()

// Copia de un ejercicio o bloque sin identificadores de interfaz (la copia recibe ids nuevos)
export const cloneItem = (item) => withoutUid(item)

export const plural = (n, singular, pluralForm = `${singular}s`) =>
    `${n} ${n === 1 ? singular : pluralForm}`

// ---------- Peso progresivo ----------
// Se guarda en el mismo campo `peso` como texto: "20 / 25 / 30" (un valor por serie o ronda)
export const MAX_PROG_VALUES = 20

export const isProgressive = (peso) => typeof peso === 'string' && peso.includes('/')
export const splitPeso = (peso) => (peso ? String(peso).split('/').map(s => s.trim()) : [])

// Ajusta la lista a `count` valores, repitiendo el último al agregar
export const resize = (values, count) => {
    const last = values[values.length - 1] ?? ''
    return Array.from({ length: count }, (_, i) => values[i] ?? last)
}

export const joinPeso = (values) => (values.some(v => v !== '') ? values.join(' / ') : '')
