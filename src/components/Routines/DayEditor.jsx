import React, { useContext, useState } from 'react'
import { RoutineContext } from '../../context/RoutineContext'
import { DAYS, EXERCISE_DEFAULTS, BLOCK_DISCIPLINES, METHODOLOGIES, isBlock, newBlock, newUid, blockTitle, countExercises } from '../../context/routineConstants'
import BlockCard from './BlockCard'
import ExercisePicker from './ExercisePicker'
import { FaArrowUp, FaArrowDown, FaClone, FaShare, FaTrash, FaRegCopy, FaMoon, FaDumbbell, FaPlus, FaChartLine, FaStopwatch } from 'react-icons/fa'
import { cloneItem, plural, MAX_PROG_VALUES, isProgressive, splitPeso, resize, joinPeso } from './utils'
import { CopyMenu, Field, ProgressiveWeight } from './controls'

// Series de un ejercicio suelto → cantidad de campos del peso progresivo
const seriesCount = (series) => {
    const n = parseInt(series, 10)
    return Number.isFinite(n) && n > 0 ? Math.min(n, MAX_PROG_VALUES) : 1
}

// ---------- Tarjeta de ejercicio ----------
const ExerciseCard = ({ item, index, total, day, onChange, onMove, onDuplicate, onCopyTo, onRemove }) => {
    const [showPeso, setShowPeso] = useState(Boolean(item.peso))
    const [showTiempo, setShowTiempo] = useState(Boolean(item.tiempo))
    const [progressive, setProgressive] = useState(isProgressive(item.peso))

    const count = seriesCount(item.series)
    const progValues = resize(splitPeso(item.peso), count)

    const toggleProgressive = () => {
        if (progressive) {
            // Volver a un solo peso: se conserva el de la primera serie
            onChange({ peso: splitPeso(item.peso)[0] ?? '' })
        } else {
            // Un campo por serie, todos con el peso actual como punto de partida
            onChange({ peso: joinPeso(resize([item.peso ?? ''], count)) })
        }
        setProgressive(p => !p)
    }

    const changeSeries = (value) => {
        if (!progressive) return onChange('series', value)
        // Si el peso es progresivo, la cantidad de campos acompaña a las series
        onChange({ series: value, peso: joinPeso(resize(splitPeso(item.peso), seriesCount(value))) })
    }

    return (
        <li className="rm-ex">
            <div className="rm-ex-order">
                <button type="button" onClick={() => onMove(-1)} disabled={index === 0} aria-label="Subir" title="Subir">
                    <FaArrowUp />
                </button>
                <span className="rm-ex-num">{index + 1}</span>
                <button type="button" onClick={() => onMove(1)} disabled={index === total - 1} aria-label="Bajar" title="Bajar">
                    <FaArrowDown />
                </button>
            </div>

            <div className="rm-ex-main">
                <strong className="rm-ex-name">{item.nombre}</strong>
                <div className="rm-ex-fields">
                    <Field label="Series" value={item.series} onChange={changeSeries} inputMode="numeric" placeholder="3" width="3.2em" />
                    <Field label="Reps" value={item.repeticiones} onChange={(v) => onChange('repeticiones', v)} placeholder="12" width="4.2em" />
                    <Field label="Descanso" value={item.descanso} onChange={(v) => onChange('descanso', v)} placeholder="60 s" width="5em" />
                    {showPeso && (
                        <div className="rm-peso">
                            {progressive
                                ? <ProgressiveWeight title="Peso por serie (kg)" values={progValues} labels={progValues.map((_, i) => `S${i + 1}`)} onChange={(vals) => onChange('peso', joinPeso(vals))} />
                                : <Field label="Peso" value={item.peso} onChange={(v) => onChange('peso', v)} suffix="kg" inputMode="decimal" placeholder="—" width="3.8em" />}
                            <button
                                type="button"
                                className={`rm-prog-toggle ${progressive ? 'on' : ''}`}
                                aria-pressed={progressive}
                                onClick={toggleProgressive}
                                title={progressive ? 'Usar el mismo peso en todas las series' : 'Cargar un peso distinto por serie'}
                            >
                                <FaChartLine /> Progresivo
                            </button>
                        </div>
                    )}
                    {showTiempo && (
                        <Field label="Duración" value={item.tiempo} onChange={(v) => onChange('tiempo', v)} placeholder="30 s" width="5em" />
                    )}
                    {(!showPeso || !showTiempo) && (
                        <div className="rm-ex-extra">
                            {!showPeso && <button type="button" onClick={() => setShowPeso(true)}><FaPlus /> Peso</button>}
                            {!showTiempo && <button type="button" onClick={() => setShowTiempo(true)}><FaPlus /> Duración</button>}
                        </div>
                    )}
                </div>
            </div>

            <div className="rm-ex-actions">
                <button type="button" className="rm-icon-btn" onClick={onDuplicate} title="Duplicar" aria-label={`Duplicar ${item.nombre}`}>
                    <FaClone />
                </button>
                <CopyMenu
                    excludeDay={day}
                    title={`Copiar “${item.nombre}” a…`}
                    onConfirm={onCopyTo}
                    buttonClass="rm-icon-btn"
                    buttonTitle="Copiar a otro día"
                >
                    <FaShare />
                </CopyMenu>
                <button type="button" className="rm-icon-btn danger" onClick={onRemove} title="Eliminar" aria-label={`Eliminar ${item.nombre}`}>
                    <FaTrash />
                </button>
            </div>
        </li>
    )
}

// ---------- Editor del día seleccionado ----------
const DayEditor = ({ day, pickerRef, notify, onToggleDay, onOpenCatalog }) => {
    const { currentRoutine, activeDays, exercises, addExercise, updateCurrentRoutineDay } = useContext(RoutineContext)
    const dayInfo = DAYS.find(d => d.key === day)
    const items = currentRoutine.dias[day] || []
    const isActive = activeDays.includes(day)
    const blocksEnabled = BLOCK_DISCIPLINES.includes(currentRoutine.disciplina)
    const exerciseCount = countExercises(items)
    const [focusBlockUid, setFocusBlockUid] = useState(null)

    const setItems = (list) => updateCurrentRoutineDay(day, list)

    const addFromCatalog = (ex) => {
        setItems([...items, {
            exerciseId: ex.id,
            nombre: ex.nombre,
            series: EXERCISE_DEFAULTS.series,
            repeticiones: ex.repeticiones || EXERCISE_DEFAULTS.repeticiones,
            descanso: ex.descanso || EXERCISE_DEFAULTS.descanso,
            peso: ex.peso || '',
            tiempo: ex.tiempo || '',
        }])
    }

    const createAndAdd = async (nombre) => {
        const result = await addExercise({ nombre, repeticiones: '', peso: '', tiempo: '', descanso: '' })
        if (!result.success) {
            notify('No se pudo crear el ejercicio', { type: 'error' })
            return false
        }
        addFromCatalog({ id: result.id, nombre })
        notify(`“${nombre}” se creó en el catálogo y se agregó al ${dayInfo.label.toLowerCase()}`)
        return true
    }

    const addBlock = (key) => {
        const block = { ...newBlock(key), uid: newUid() }
        setItems([...items, block])
        setFocusBlockUid(block.uid)
    }

    // Acepta (campo, valor) o un objeto con varios campos
    const updateItem = (index, field, value) => {
        const changes = typeof field === 'object' ? field : { [field]: value }
        setItems(items.map((it, i) => (i === index ? { ...it, ...changes } : it)))
    }

    const move = (index, dir) => {
        const target = index + dir
        if (target < 0 || target >= items.length) return
        const next = [...items]
        ;[next[index], next[target]] = [next[target], next[index]]
        setItems(next)
    }

    const duplicate = (index) => {
        const next = [...items]
        next.splice(index + 1, 0, cloneItem(items[index]))
        setItems(next)
    }

    const remove = (index) => {
        const removed = items[index]
        const before = items
        setItems(items.filter((_, i) => i !== index))
        notify(`Se quitó “${isBlock(removed) ? blockTitle(removed) : removed.nombre}”`, {
            type: 'info',
            action: { label: 'Deshacer', onClick: () => updateCurrentRoutineDay(day, before) }
        })
    }

    const copyTo = (sourceItems, targetDays) => {
        targetDays.forEach(t => {
            updateCurrentRoutineDay(t, [...(currentRoutine.dias[t] || []), ...sourceItems.map(cloneItem)])
        })
        const names = targetDays.map(t => DAYS.find(d => d.key === t).short).join(', ')
        const what = sourceItems.length === 1 && isBlock(sourceItems[0])
            ? `“${blockTitle(sourceItems[0])}” copiado`
            : `${plural(countExercises(sourceItems), 'ejercicio')} copiado${countExercises(sourceItems) === 1 ? '' : 's'}`
        notify(`${what} a ${names}`)
    }

    return (
        <section className="rm-day-editor" aria-label={`Ejercicios del ${dayInfo.label}`}>
            <div className="rm-day-editor-head">
                <div>
                    <h4>{dayInfo.label}</h4>
                    <span className="rm-muted">
                        {isActive ? plural(exerciseCount, 'ejercicio') : 'Día de descanso'}
                    </span>
                </div>
                <div className="rm-day-editor-actions">
                    {items.length > 0 && (
                        <CopyMenu
                            excludeDay={day}
                            title={`Copiar los ${exerciseCount} ejercicios del ${dayInfo.label.toLowerCase()} a…`}
                            onConfirm={(targets) => copyTo(items, targets)}
                            buttonClass="rm-btn rm-btn-ghost rm-btn-sm"
                            buttonTitle="Copiar todo el día a otros días"
                        >
                            <FaRegCopy /> Copiar día a…
                        </CopyMenu>
                    )}
                    <button type="button" className="rm-btn rm-btn-ghost rm-btn-sm" onClick={() => onToggleDay(day)}>
                        {isActive ? <><FaMoon /> Marcar descanso</> : <><FaDumbbell /> Activar día</>}
                    </button>
                </div>
            </div>

            {isActive && items.length > 0 && (
                <ol className="rm-ex-list">
                    {items.map((item, i) => isBlock(item) ? (
                        <BlockCard
                            key={item.uid}
                            item={item}
                            index={i}
                            total={items.length}
                            day={day}
                            autoFocus={item.uid === focusBlockUid}
                            notify={notify}
                            onChange={(changes) => updateItem(i, changes)}
                            onMove={(dir) => move(i, dir)}
                            onDuplicate={() => duplicate(i)}
                            onCopyTo={(targets) => copyTo([item], targets)}
                            onRemove={() => remove(i)}
                        />
                    ) : (
                        <ExerciseCard
                            key={item.uid}
                            item={item}
                            index={i}
                            total={items.length}
                            day={day}
                            onChange={(field, value) => updateItem(i, field, value)}
                            onMove={(dir) => move(i, dir)}
                            onDuplicate={() => duplicate(i)}
                            onCopyTo={(targets) => copyTo([item], targets)}
                            onRemove={() => remove(i)}
                        />
                    ))}
                </ol>
            )}

            {isActive && items.length === 0 && (
                <div className="rm-empty">
                    <FaDumbbell />
                    <p>Este día todavía no tiene ejercicios.</p>
                    <span>
                        Buscalos abajo: con un click se agregan con 3 series × 12 reps, y después ajustás los valores acá mismo.
                        {blocksEnabled && ' Para trabajar con EMOM, AMRAP, Tabata, etc., agregá un bloque.'}
                    </span>
                </div>
            )}

            {!isActive && (
                <div className="rm-empty rm-empty-rest">
                    <FaMoon />
                    <p>{dayInfo.label} es día de descanso.</p>
                    <span>Si agregás un ejercicio, el día pasa a ser de entrenamiento automáticamente.</span>
                </div>
            )}

            <ExercisePicker
                inputRef={pickerRef}
                label={<>Agregar ejercicio a <strong>{dayInfo.label.toLowerCase()}</strong></>}
                usedIds={items.filter(i => !isBlock(i)).map(i => i.exerciseId)}
                onPick={addFromCatalog}
                onCreate={createAndAdd}
                onOpenCatalog={onOpenCatalog}
            />
            {blocksEnabled && (
                <div className="rm-block-add">
                    <span className="rm-block-add-label"><FaStopwatch /> O agregá un bloque con metodología:</span>
                    <div className="rm-block-add-options">
                        {METHODOLOGIES.map(m => (
                            <button key={m.key} type="button" className="rm-chip" title={m.nombreLargo} onClick={() => addBlock(m.key)}>
                                <FaPlus /> {m.key}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {exercises.length > 0 && (
                <p className="rm-hint">Tip: escribí y apretá <kbd>Enter</kbd> para agregar varios seguidos.</p>
            )}
        </section>
    )
}

export default DayEditor
