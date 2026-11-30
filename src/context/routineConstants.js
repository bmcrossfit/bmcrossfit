// Semana completa. Las rutinas guardadas antes solo tenían lunes a viernes:
// al cargarlas, las claves faltantes se completan con [].
export const DAYS = [
    { key: 'lunes', short: 'Lun', label: 'Lunes' },
    { key: 'martes', short: 'Mar', label: 'Martes' },
    { key: 'miercoles', short: 'Mié', label: 'Miércoles' },
    { key: 'jueves', short: 'Jue', label: 'Jueves' },
    { key: 'viernes', short: 'Vie', label: 'Viernes' },
    { key: 'sabado', short: 'Sáb', label: 'Sábado' },
    { key: 'domingo', short: 'Dom', label: 'Domingo' },
]
export const DAY_KEYS = DAYS.map(d => d.key)
export const DISCIPLINES = ['Funcional', 'Musculación', 'Crossfit']

// Valores por defecto al agregar un ejercicio a un día
export const EXERCISE_DEFAULTS = { series: '3', repeticiones: '12', descanso: '60 s' }

// ---------- Bloques con metodología (Funcional / Crossfit) ----------
// Un día puede mezclar ejercicios sueltos y bloques:
// { tipo: 'bloque', metodologia, duracion, rondas, trabajo, descanso, descripcion, ejercicios: [...] }
export const BLOCK_DISCIPLINES = ['Funcional', 'Crossfit']
export const isBlock = (item) => item?.tipo === 'bloque'

// fields: parámetros que se muestran para cada metodología
export const METHODOLOGIES = [
    {
        key: 'EMOM',
        nombreLargo: 'Every Minute On the Minute',
        fields: ['duracion', 'trabajo', 'descanso'],
        defaults: { duracion: '12', rondas: '', trabajo: '', descanso: '' },
        descripcion: 'Al inicio de cada minuto se hacen las repeticiones indicadas; el tiempo que sobra del minuto es descanso. Con varios ejercicios se rota uno por minuto.',
    },
    {
        key: 'AMRAP',
        nombreLargo: 'As Many Rounds As Possible',
        fields: ['duracion', 'descanso'],
        defaults: { duracion: '15', rondas: '', trabajo: '', descanso: '' },
        descripcion: 'Hacer la mayor cantidad de rondas posibles del circuito en el tiempo indicado, descansando solo lo necesario. Se anotan las rondas completadas.',
    },
    {
        key: 'Tabata',
        nombreLargo: 'Intervalos de alta intensidad',
        fields: ['rondas', 'trabajo', 'descanso'],
        defaults: { duracion: '', rondas: '8', trabajo: '20 s', descanso: '10 s' },
        descripcion: 'Rondas de trabajo al máximo esfuerzo seguidas de un descanso corto (clásico: 8 rondas de 20 s de trabajo y 10 s de descanso, 4 minutos por ejercicio).',
    },
    {
        key: 'For Time',
        nombreLargo: 'Contra reloj',
        fields: ['rondas', 'duracion'],
        defaults: { duracion: '', rondas: '3', trabajo: '', descanso: '' },
        descripcion: 'Completar todo el trabajo lo más rápido posible. El tiempo límite (time cap) es opcional; se anota el tiempo final.',
    },
    {
        key: 'Circuito',
        nombreLargo: 'Vueltas al circuito',
        fields: ['rondas', 'descanso'],
        defaults: { duracion: '', rondas: '3', trabajo: '', descanso: '60 s' },
        descripcion: 'Se hacen los ejercicios uno tras otro sin pausa; al terminar la vuelta se descansa y se repite la cantidad de rondas indicada.',
    },
    {
        key: 'Intervalos',
        nombreLargo: 'Trabajo y descanso fijos',
        fields: ['rondas', 'trabajo', 'descanso'],
        defaults: { duracion: '', rondas: '3', trabajo: '40 s', descanso: '20 s' },
        descripcion: 'En cada ejercicio se alterna un tiempo fijo de trabajo y uno de descanso, durante las rondas indicadas.',
    },
    {
        key: 'Personalizada',
        nombreLargo: 'Metodología propia',
        fields: ['duracion', 'rondas', 'trabajo', 'descanso'],
        defaults: { duracion: '', rondas: '', trabajo: '', descanso: '' },
        descripcion: '',
    },
]
export const PRESET_KEYS = METHODOLOGIES.filter(m => m.key !== 'Personalizada').map(m => m.key)

// Para una metodología propia, `metodologia` guarda el nombre que escribió el entrenador
export const methodologyOf = (block) =>
    METHODOLOGIES.find(m => m.key === block.metodologia) || METHODOLOGIES.find(m => m.key === 'Personalizada')

export const newBlock = (key = 'EMOM') => {
    const m = METHODOLOGIES.find(x => x.key === key)
    return {
        tipo: 'bloque',
        metodologia: key === 'Personalizada' ? '' : key,
        ...m.defaults,
        descripcion: m.descripcion,
        ejercicios: [],
    }
}

// Cantidad de ejercicios de una lista (los bloques cuentan sus ejercicios)
export const countExercises = (list = []) =>
    list.reduce((acc, item) => acc + (isBlock(item) ? (item.ejercicios || []).length : 1), 0)

// Ids de catálogo usados en una lista (incluye los de los bloques)
export const exerciseIdsOf = (list = []) =>
    list.flatMap(item => (isBlock(item) ? (item.ejercicios || []).map(e => e.exerciseId) : [item.exerciseId]))

// ---------- Identificadores de interfaz ----------
// `uid` solo sirve para la interfaz (keys de React, reordenar); nunca se guarda en Firestore
export const newUid = () =>
    (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`)

export const withUid = (item) => {
    const next = { ...item, uid: item.uid ?? newUid() }
    if (isBlock(item)) {
        next.ejercicios = (item.ejercicios || []).map(e => ({ ...e, uid: e.uid ?? newUid() }))
    }
    return next
}

export const withoutUid = (item) => {
    const { uid: _uid, ...rest } = item
    if (isBlock(rest)) {
        rest.ejercicios = (rest.ejercicios || []).map(e => {
            const { uid: _exUid, ...clean } = e
            return clean
        })
    }
    return rest
}

// Título corto del bloque, como lo escribe un entrenador: "EMOM x12", "AMRAP 15 min"…
export const blockTitle = (block) => {
    const m = methodologyOf(block)
    const { duracion, rondas, trabajo, descanso } = block
    switch (m.key) {
        case 'EMOM': return duracion ? `EMOM x${duracion}` : 'EMOM'
        case 'AMRAP': return duracion ? `AMRAP ${duracion} min` : 'AMRAP'
        case 'Tabata': return rondas ? `Tabata ${rondas} rondas` : 'Tabata'
        case 'For Time': return ['For Time', rondas && `${rondas} rondas`, duracion && `cap ${duracion} min`].filter(Boolean).join(' · ')
        case 'Circuito': return rondas ? `Circuito x${rondas}` : 'Circuito'
        case 'Intervalos': return ['Intervalos', trabajo && descanso && `${trabajo} / ${descanso}`, rondas && `x${rondas}`].filter(Boolean).join(' ')
        default: return block.metodologia?.trim() || 'Bloque personalizado'
    }
}

// Minutos del EMOM en que toca el ejercicio `index` (se rota uno por minuto)
export const emomMinutes = (index, count, duracion) => {
    const total = parseInt(duracion, 10)
    if (!count || !Number.isFinite(total) || total <= 0) return []
    const mins = []
    for (let m = index + 1; m <= total; m += count) mins.push(m)
    return mins
}
