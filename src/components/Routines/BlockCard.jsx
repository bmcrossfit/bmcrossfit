import React, { useContext, useEffect, useRef, useState } from 'react'
import { RoutineContext } from '../../context/RoutineContext'
import { METHODOLOGIES, methodologyOf, blockTitle, newUid, emomMinutes } from '../../context/routineConstants'
import ExercisePicker from './ExercisePicker'
import { CopyMenu, Field, ProgressiveWeight } from './controls'
import {
    FaArrowUp, FaArrowDown, FaClone, FaShare, FaTrash, FaChevronDown, FaChevronUp,
    FaStopwatch, FaTimes, FaUndo, FaChartLine
} from 'react-icons/fa'
import { plural, MAX_PROG_VALUES, isProgressive, splitPeso, resize, joinPeso } from './utils'

// "20 s", "20", "1 min", "1:30", "90''" → segundos (null si no se entiende)
const toSeconds = (value) => {
    if (!value) return null
    const v = String(value).trim().toLowerCase()
    const mmss = v.match(/^(\d+):(\d{1,2})$/)
    if (mmss) return Number(mmss[1]) * 60 + Number(mmss[2])
    const n = parseFloat(v.replace(',', '.'))
    if (!Number.isFinite(n)) return null
    return /m/.test(v) || v.endsWith("'") && !v.endsWith("''") ? n * 60 : n
}

const formatDuration = (seconds) => {
    const m = Math.floor(seconds / 60)
    const s = Math.round(seconds % 60)
    if (!m) return `${s} s`
    return s ? `${m} min ${s} s` : `${m} min`
}


// Explicación calculada a partir de los parámetros
const computedSummary = (block, count) => {
    const key = methodologyOf(block).key
    if (key === 'EMOM') {
        const total = parseInt(block.duracion, 10)
        if (!Number.isFinite(total) || !count) return null
        if (count === 1) return `${total} minutos: el ejercicio se hace al inicio de cada minuto.`
        const vueltas = total / count
        return `${total} minutos con ${count} ejercicios: uno por minuto, ${Number.isInteger(vueltas) ? `${vueltas} vueltas` : `≈ ${vueltas.toFixed(1)} vueltas`}.`
    }
    if (key === 'Tabata' || key === 'Intervalos') {
        const rondas = parseInt(block.rondas, 10)
        const t = toSeconds(block.trabajo)
        const d = toSeconds(block.descanso)
        if (!Number.isFinite(rondas) || t == null || d == null) return null
        const perEx = rondas * (t + d)
        return `${formatDuration(perEx)} por ejercicio${count > 1 ? `, ≈ ${formatDuration(perEx * count)} en total` : ''}.`
    }
    return null
}

const PARAM_LABELS = {
    duracion: (key) => (key === 'For Time' ? 'Time cap' : 'Duración'),
    rondas: () => 'Rondas',
    trabajo: () => 'Trabajo',
    descanso: (key) => (key === 'Circuito' ? 'Descanso entre rondas' : 'Descanso'),
}
const PARAM_PROPS = {
    duracion: { suffix: 'min', inputMode: 'numeric', placeholder: '12', width: '3em' },
    rondas: { inputMode: 'numeric', placeholder: '3', width: '3em' },
    trabajo: { placeholder: '40 s', width: '4.5em' },
    descanso: { placeholder: '20 s', width: '4.5em' },
}

// Rondas fijas de un ejercicio dentro del bloque (null = cantidad libre, ej. AMRAP)
const fixedRounds = (block, index, count) => {
    const key = methodologyOf(block).key
    if (key === 'EMOM') return emomMinutes(index, count, block.duracion).length || null
    if (key === 'AMRAP') return null
    const r = parseInt(block.rondas, 10)
    return Number.isFinite(r) && r > 0 ? Math.min(r, MAX_PROG_VALUES) : null
}

// ---------- Ejercicio dentro de un bloque ----------
const BlockExerciseRow = ({ exercise: e, index, count, block, onChange, onMove, onRemove }) => {
    const [progressive, setProgressive] = useState(isProgressive(e.peso))
    const isEmom = methodologyOf(block).key === 'EMOM'
    const mins = isEmom ? emomMinutes(index, count, block.duracion) : []
    const rounds = fixedRounds(block, index, count)

    // Con rondas fijas la cantidad de campos las acompaña; si no, se agregan a mano (mín. 2)
    const stored = splitPeso(e.peso)
    const values = rounds ? resize(stored, rounds) : resize(stored, Math.max(stored.length, 2))
    const labels = values.map((_, i) => (isEmom && mins[i] ? `M${mins[i]}` : `R${i + 1}`))

    const toggleProgressive = () => {
        if (progressive) onChange({ peso: stored[0] ?? '' })
        else onChange({ peso: joinPeso(resize([e.peso ?? ''], rounds || 3)) })
        setProgressive(p => !p)
    }

    return (
        <li className={progressive ? 'is-progressive' : ''}>
            <div className="rm-block-ex-order">
                <button type="button" onClick={() => onMove(-1)} disabled={index === 0} aria-label="Subir" title="Subir"><FaArrowUp /></button>
                <button type="button" onClick={() => onMove(1)} disabled={index === count - 1} aria-label="Bajar" title="Bajar"><FaArrowDown /></button>
            </div>
            <div className="rm-block-ex-name">
                <strong>{e.nombre}</strong>
                {mins.length > 0 && (
                    <span className="rm-tag" title="Minutos en los que se hace este ejercicio">
                        Min {mins.join(' · ')}
                    </span>
                )}
            </div>
            <Field label="Reps" value={e.repeticiones} onChange={(v) => onChange({ repeticiones: v })} placeholder="10" width="4em" />
            <div className="rm-peso">
                {progressive
                    ? (
                        <ProgressiveWeight
                            title={isEmom ? 'Peso por minuto (kg)' : 'Peso por ronda (kg)'}
                            values={values}
                            labels={labels}
                            onChange={(vals) => onChange({ peso: joinPeso(vals) })}
                            onAdd={rounds ? undefined : () => onChange({ peso: joinPeso([...values, values[values.length - 1] ?? '']) })}
                            onRemove={rounds ? undefined : () => onChange({ peso: joinPeso(values.slice(0, -1)) })}
                        />
                    )
                    : <Field label="Peso" value={e.peso} onChange={(v) => onChange({ peso: v })} suffix="kg" inputMode="decimal" placeholder="—" width="3.5em" />}
                <button
                    type="button"
                    className={`rm-prog-toggle ${progressive ? 'on' : ''}`}
                    aria-pressed={progressive}
                    onClick={toggleProgressive}
                    title={progressive ? 'Usar el mismo peso en todas las rondas' : 'Cargar un peso distinto por ronda'}
                >
                    <FaChartLine /> Progresivo
                </button>
            </div>
            <button
                type="button"
                className="rm-icon-btn danger"
                onClick={onRemove}
                title="Quitar del bloque"
                aria-label={`Quitar ${e.nombre} del bloque`}
            >
                <FaTimes />
            </button>
        </li>
    )
}

const BlockCard = ({ item, index, total, day, autoFocus, notify, onChange, onMove, onDuplicate, onCopyTo, onRemove }) => {
    const { addExercise } = useContext(RoutineContext)
    const [expanded, setExpanded] = useState(true)
    const pickerRef = useRef(null)
    const cardRef = useRef(null)

    const method = methodologyOf(item)
    const isCustom = method.key === 'Personalizada'
    const ejercicios = item.ejercicios || []
    const title = blockTitle(item)
    const summary = computedSummary(item, ejercicios.length)

    // Al crear el bloque, llevar el foco a su buscador de ejercicios
    useEffect(() => {
        if (!autoFocus) return
        cardRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
        pickerRef.current?.focus({ preventScroll: true })
    }, [autoFocus])

    const setEjercicios = (list) => onChange({ ejercicios: list })

    const changeMethod = (key) => {
        if (key === method.key) return
        const m = METHODOLOGIES.find(x => x.key === key)
        // Las metodologías predefinidas traen sus valores típicos; la personalizada conserva los actuales
        const params = key === 'Personalizada'
            ? {}
            : Object.fromEntries(['duracion', 'rondas', 'trabajo', 'descanso'].map(f => [f, m.defaults[f]]))
        // Solo se reemplaza la explicación si no la había editado el entrenador
        const untouched = !item.descripcion || item.descripcion === method.descripcion
        onChange({
            metodologia: key === 'Personalizada' ? '' : key,
            ...params,
            ...(untouched ? { descripcion: m.descripcion } : {}),
        })
    }

    const addToBlock = (ex) => {
        setEjercicios([...ejercicios, {
            uid: newUid(),
            exerciseId: ex.id,
            nombre: ex.nombre,
            repeticiones: ex.repeticiones || '',
            peso: ex.peso || '',
        }])
    }

    const createAndAdd = async (nombre) => {
        const result = await addExercise({ nombre, repeticiones: '', peso: '', tiempo: '', descanso: '' })
        if (!result.success) {
            notify('No se pudo crear el ejercicio', { type: 'error' })
            return false
        }
        addToBlock({ id: result.id, nombre })
        notify(`“${nombre}” se creó en el catálogo y se agregó al bloque`)
        return true
    }

    const updateEx = (i, changes) =>
        setEjercicios(ejercicios.map((e, j) => (j === i ? { ...e, ...changes } : e)))

    const moveEx = (i, dir) => {
        const t = i + dir
        if (t < 0 || t >= ejercicios.length) return
        const next = [...ejercicios]
        ;[next[i], next[t]] = [next[t], next[i]]
        setEjercicios(next)
    }

    const removeEx = (i) => {
        const before = ejercicios
        setEjercicios(ejercicios.filter((_, j) => j !== i))
        notify(`Se quitó “${before[i].nombre}” del bloque`, {
            type: 'info',
            action: { label: 'Deshacer', onClick: () => setEjercicios(before) }
        })
    }

    return (
        <li className="rm-ex rm-block" ref={cardRef}>
            <div className="rm-ex-order">
                <button type="button" onClick={() => onMove(-1)} disabled={index === 0} aria-label="Subir bloque" title="Subir">
                    <FaArrowUp />
                </button>
                <span className="rm-ex-num">{index + 1}</span>
                <button type="button" onClick={() => onMove(1)} disabled={index === total - 1} aria-label="Bajar bloque" title="Bajar">
                    <FaArrowDown />
                </button>
            </div>

            <div className="rm-ex-main">
                <button
                    type="button"
                    className="rm-block-head"
                    onClick={() => setExpanded(e => !e)}
                    aria-expanded={expanded}
                >
                    <span className="rm-block-badge"><FaStopwatch /> {isCustom ? 'Bloque' : method.key}</span>
                    <strong className="rm-block-title">{title}</strong>
                    <span className="rm-muted">{plural(ejercicios.length, 'ejercicio')}</span>
                    {expanded ? <FaChevronUp className="rm-block-chevron" /> : <FaChevronDown className="rm-block-chevron" />}
                </button>

                {!expanded && ejercicios.length > 0 && (
                    <p className="rm-block-collapsed">{ejercicios.map(e => e.nombre).join(' · ')}</p>
                )}

                {expanded && (
                    <div className="rm-block-body">
                        {/* Metodología */}
                        <div className="rm-block-methods" role="radiogroup" aria-label="Metodología">
                            {METHODOLOGIES.map(m => (
                                <button
                                    key={m.key}
                                    type="button"
                                    role="radio"
                                    aria-checked={method.key === m.key}
                                    className={`rm-chip ${method.key === m.key ? 'active' : ''}`}
                                    title={m.nombreLargo}
                                    onClick={() => changeMethod(m.key)}
                                >
                                    {m.key}
                                </button>
                            ))}
                        </div>

                        {/* Parámetros */}
                        <div className="rm-ex-fields">
                            {isCustom && (
                                <label className="rm-field rm-field-wide">
                                    <span className="rm-field-label">Nombre de la metodología</span>
                                    <span className="rm-field-input">
                                        <input
                                            type="text"
                                            value={item.metodologia || ''}
                                            placeholder="Ej.: Escalera 10 a 1"
                                            onChange={(e) => onChange({ metodologia: e.target.value })}
                                        />
                                    </span>
                                </label>
                            )}
                            {method.fields.map(f => (
                                <Field
                                    key={f}
                                    label={PARAM_LABELS[f](method.key)}
                                    value={item[f]}
                                    onChange={(v) => onChange({ [f]: v })}
                                    {...PARAM_PROPS[f]}
                                />
                            ))}
                        </div>

                        {summary && <p className="rm-block-summary"><FaStopwatch /> {summary}</p>}

                        {/* Explicación */}
                        <label className="rm-field rm-block-desc">
                            <span className="rm-field-label">
                                Explicación {!isCustom && <>de {method.key} <em>({method.nombreLargo})</em></>}
                                {!isCustom && item.descripcion !== method.descripcion && (
                                    <button
                                        type="button"
                                        className="rm-inline-link"
                                        onClick={() => onChange({ descripcion: method.descripcion })}
                                    >
                                        <FaUndo /> Restaurar texto
                                    </button>
                                )}
                            </span>
                            <textarea
                                rows={2}
                                value={item.descripcion || ''}
                                placeholder="Cómo se hace este bloque…"
                                onChange={(e) => onChange({ descripcion: e.target.value })}
                            />
                        </label>

                        {/* Ejercicios del bloque */}
                        {ejercicios.length > 0 && (
                            <ol className="rm-block-ex">
                                {ejercicios.map((e, i) => (
                                    <BlockExerciseRow
                                        key={e.uid ?? i}
                                        exercise={e}
                                        index={i}
                                        count={ejercicios.length}
                                        block={item}
                                        onChange={(changes) => updateEx(i, changes)}
                                        onMove={(dir) => moveEx(i, dir)}
                                        onRemove={() => removeEx(i)}
                                    />
                                ))}
                            </ol>
                        )}

                        <ExercisePicker
                            id={`rm-block-picker-${item.uid}`}
                            inputRef={pickerRef}
                            compact
                            placeholder={`Agregar ejercicio al ${title}…`}
                            usedIds={ejercicios.map(e => e.exerciseId)}
                            usedLabel="Ya en el bloque"
                            onPick={addToBlock}
                            onCreate={createAndAdd}
                        />
                    </div>
                )}
            </div>

            <div className="rm-ex-actions">
                <button type="button" className="rm-icon-btn" onClick={onDuplicate} title="Duplicar bloque" aria-label={`Duplicar ${title}`}>
                    <FaClone />
                </button>
                <CopyMenu
                    excludeDay={day}
                    title={`Copiar “${title}” a…`}
                    onConfirm={onCopyTo}
                    buttonClass="rm-icon-btn"
                    buttonTitle="Copiar a otro día"
                >
                    <FaShare />
                </CopyMenu>
                <button type="button" className="rm-icon-btn danger" onClick={onRemove} title="Eliminar bloque" aria-label={`Eliminar ${title}`}>
                    <FaTrash />
                </button>
            </div>
        </li>
    )
}

export default BlockCard
