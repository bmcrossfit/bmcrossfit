import React, { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { RoutineContext } from '../../context/RoutineContext'
import { DAYS, DAY_KEYS, DISCIPLINES, countExercises } from '../../context/routineConstants'
import RoutineSidebar from './RoutineSidebar'
import DayStrip from './DayStrip'
import DayEditor from './DayEditor'
import {
    FaPen, FaDumbbell, FaRegCalendarAlt, FaListUl, FaInfoCircle, FaTrash,
    FaSave, FaCheck, FaCircle, FaBars, FaRegClipboard, FaRegFileAlt
} from 'react-icons/fa'
import { plural } from './utils'
import './Routines.css'

const firstActiveDay = (dias = {}) => DAY_KEYS.find(k => dias[k]?.length) || DAY_KEYS[0]

const WeeklyView = ({ onSave, guard, notify, setDialog, onOpenCatalog }) => {
    const {
        currentRoutine,
        savedRoutines,
        activeDays,
        isDirty,
        loading,
        updateCurrentRoutineMeta,
        updateCurrentRoutineDay,
        setDayActive,
        loadRoutineToEdit,
        clearCurrentRoutine,
        deleteRoutine
    } = useContext(RoutineContext)

    const [selectedDay, setSelectedDay] = useState(() => firstActiveDay(currentRoutine.dias))
    const [nameError, setNameError] = useState(false)
    const [showSidebar, setShowSidebar] = useState(false) // solo en pantallas chicas
    const [focusPicker, setFocusPicker] = useState(0)
    const nameRef = useRef(null)
    const pickerRef = useRef(null)
    const mainRef = useRef(null)

    const isNew = !currentRoutine.id
    const totalExercises = DAY_KEYS.reduce((acc, k) => acc + countExercises(currentRoutine.dias[k]), 0)
    const emptyActiveDay = DAYS.find(d => activeDays.includes(d.key) && !countExercises(currentRoutine.dias[d.key]))

    // Llevar el foco al buscador de ejercicios cuando se pide "Agregar" desde un día
    useEffect(() => {
        if (focusPicker) {
            pickerRef.current?.focus()
            pickerRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
        }
    }, [focusPicker])

    // ---------- Pasos (indicador de progreso, no bloquea la navegación) ----------
    const steps = useMemo(() => {
        const s1 = Boolean(currentRoutine.nombre.trim()) && activeDays.length > 0
        const s2 = totalExercises > 0 && !emptyActiveDay
        const s3 = !isNew && !isDirty
        return [
            { label: 'Configurar rutina', done: s1 },
            { label: 'Asignar ejercicios', done: s2 },
            { label: 'Guardar', done: s3 },
        ]
    }, [currentRoutine.nombre, activeDays.length, totalExercises, emptyActiveDay, isNew, isDirty])
    const currentStep = steps.findIndex(s => !s.done)

    const nextHint = (() => {
        if (!currentRoutine.nombre.trim()) return 'Escribí un nombre para la rutina.'
        if (activeDays.length === 0) return 'Elegí los días de entrenamiento con el interruptor de cada día.'
        if (emptyActiveDay) return `Agregá ejercicios al ${emptyActiveDay.label.toLowerCase()}.`
        if (isNew || isDirty) return 'Todo listo: guardá la rutina (también con Ctrl + S).'
        return 'Rutina guardada. Podés seguir editándola cuando quieras.'
    })()

    // ---------- Acciones ----------
    const handleNew = () => guard(() => {
        clearCurrentRoutine(currentRoutine.disciplina)
        setSelectedDay(DAY_KEYS[0])
        setNameError(false)
        setShowSidebar(false)
        mainRef.current?.scrollTo({ top: 0 })
        setTimeout(() => nameRef.current?.focus(), 0)
    })

    const handleSelectRoutine = (id) => {
        if (id === currentRoutine.id) {
            setShowSidebar(false)
            return
        }
        guard(() => {
            loadRoutineToEdit(id)
            const r = savedRoutines.find(x => x.id === id)
            setSelectedDay(firstActiveDay(r?.dias))
            setNameError(false)
            setShowSidebar(false)
            mainRef.current?.scrollTo({ top: 0 })
        })
    }

    const handleToggleDay = (day) => {
        const label = DAYS.find(d => d.key === day).label
        if (activeDays.includes(day)) {
            const removed = setDayActive(day, false)
            if (removed.length) {
                notify(`${label} quedó como descanso (${plural(countExercises(removed), 'ejercicio')} quitado${countExercises(removed) === 1 ? '' : 's'})`, {
                    type: 'info',
                    action: { label: 'Deshacer', onClick: () => updateCurrentRoutineDay(day, removed) }
                })
            }
        } else {
            setDayActive(day, true)
            setSelectedDay(day)
        }
    }

    const handleAddToDay = (day) => {
        setSelectedDay(day)
        setFocusPicker(n => n + 1)
    }

    const handleSave = async () => {
        if (!currentRoutine.nombre.trim()) {
            setNameError(true)
            nameRef.current?.focus()
            notify('Poné un nombre a la rutina antes de guardar', { type: 'error' })
            return
        }
        if (totalExercises === 0) {
            notify('Agregá al menos un ejercicio antes de guardar', { type: 'error' })
            setFocusPicker(n => n + 1)
            return
        }
        await onSave()
    }

    const handleDelete = () => {
        setDialog({
            title: 'Eliminar rutina',
            message: `¿Eliminar “${currentRoutine.nombre}”? Esta acción no se puede deshacer.`,
            actions: [
                { label: 'Cancelar', variant: 'ghost', onClick: () => setDialog(null) },
                {
                    label: 'Eliminar rutina', variant: 'danger', onClick: async () => {
                        setDialog(null)
                        const result = await deleteRoutine(currentRoutine.id)
                        if (result.success) {
                            notify('Rutina eliminada')
                            setSelectedDay(DAY_KEYS[0])
                        } else {
                            notify('No se pudo eliminar la rutina', { type: 'error' })
                        }
                    }
                },
            ]
        })
    }

    return (
        <div className="rm-body">
            <RoutineSidebar
                className={showSidebar ? 'open' : ''}
                currentId={currentRoutine.id}
                isNew={isNew}
                isDirty={isDirty}
                onSelect={handleSelectRoutine}
                onNew={handleNew}
            />
            {showSidebar && <div className="rm-sidebar-backdrop" onClick={() => setShowSidebar(false)} />}

            <div className="rm-main" ref={mainRef}>
                {/* Barra superior: modo + progreso */}
                <div className="rm-topbar">
                    <button className="rm-btn rm-btn-ghost rm-btn-sm rm-sidebar-toggle" onClick={() => setShowSidebar(true)}>
                        <FaBars /> Mis rutinas
                    </button>

                    <span className={`rm-mode ${isNew ? 'new' : 'edit'}`}>
                        {isNew ? 'Creando nueva rutina' : 'Editando rutina guardada'}
                    </span>

                    <ol className="rm-steps" aria-label="Progreso">
                        {steps.map((s, i) => (
                            <li
                                key={s.label}
                                className={`${s.done ? 'done' : ''} ${i === currentStep ? 'current' : ''}`}
                                aria-current={i === currentStep ? 'step' : undefined}
                            >
                                <span className="rm-step-num">{s.done ? <FaCheck /> : i + 1}</span>
                                <span className="rm-step-label">{s.label}</span>
                            </li>
                        ))}
                    </ol>
                </div>

                <div className="rm-grid-top">
                    {/* Datos de la rutina */}
                    <section className="rm-card">
                        <h3 className="rm-card-title"><FaRegFileAlt /> Datos de la rutina</h3>
                        <div className="rm-form-row">
                            <div className="rm-form-group rm-grow">
                                <label htmlFor="rm-name">Nombre de la rutina <span className="rm-req">*</span></label>
                                <div className={`rm-input-icon ${nameError ? 'has-error' : ''}`}>
                                    <FaPen aria-hidden="true" />
                                    <input
                                        id="rm-name"
                                        ref={nameRef}
                                        type="text"
                                        placeholder="Ej.: Hipertrofia A"
                                        value={currentRoutine.nombre}
                                        aria-invalid={nameError}
                                        aria-describedby={nameError ? 'rm-name-error' : undefined}
                                        onChange={(e) => {
                                            updateCurrentRoutineMeta('nombre', e.target.value)
                                            if (e.target.value.trim()) setNameError(false)
                                        }}
                                    />
                                </div>
                                {nameError && <span id="rm-name-error" className="rm-error">El nombre es obligatorio.</span>}
                            </div>

                            <div className="rm-form-group">
                                <span className="rm-label">Disciplina <span className="rm-req">*</span></span>
                                <div className="rm-segmented" role="radiogroup" aria-label="Disciplina">
                                    {DISCIPLINES.map(d => (
                                        <button
                                            key={d}
                                            type="button"
                                            role="radio"
                                            aria-checked={currentRoutine.disciplina === d}
                                            className={currentRoutine.disciplina === d ? 'active' : ''}
                                            onClick={() => updateCurrentRoutineMeta('disciplina', d)}
                                        >
                                            {d}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Resumen */}
                    <section className="rm-card rm-summary">
                        <h3 className="rm-card-title"><FaRegClipboard /> Resumen</h3>
                        <ul className="rm-summary-list">
                            <li><FaDumbbell /> <span>Disciplina</span> <strong>{currentRoutine.disciplina}</strong></li>
                            <li><FaRegCalendarAlt /> <span>Días activos</span> <strong>{activeDays.length} de 7</strong></li>
                            <li><FaListUl /> <span>Ejercicios</span> <strong>{totalExercises}</strong></li>
                        </ul>
                        <div className="rm-next">
                            <FaInfoCircle />
                            <div>
                                <strong>Siguiente paso</strong>
                                <p>{nextHint}</p>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Planificación semanal */}
                <section className="rm-card rm-planner">
                    <div className="rm-card-title-block">
                        <h3 className="rm-card-title"><FaRegCalendarAlt /> Planificación semanal</h3>
                        <p className="rm-muted">Activá los días de entrenamiento y tocá un día para cargar sus ejercicios.</p>
                    </div>

                    <DayStrip
                        selectedDay={selectedDay}
                        onSelectDay={setSelectedDay}
                        onToggleDay={handleToggleDay}
                        onAddToDay={handleAddToDay}
                    />

                    <DayEditor
                        key={selectedDay}
                        day={selectedDay}
                        pickerRef={pickerRef}
                        notify={notify}
                        onToggleDay={handleToggleDay}
                        onOpenCatalog={onOpenCatalog}
                    />
                </section>
            </div>

            {/* Pie fijo con las acciones principales */}
            <footer className="rm-footer">
                <div className="rm-footer-left">
                    {!isNew && (
                        <button className="rm-btn rm-btn-ghost-danger" onClick={handleDelete} disabled={loading}>
                            <FaTrash /> <span>Eliminar rutina</span>
                        </button>
                    )}
                </div>
                <div className="rm-footer-right">
                    <span className={`rm-status ${isDirty ? 'dirty' : 'clean'}`} aria-live="polite">
                        {isDirty
                            ? <><FaCircle /> Cambios sin guardar</>
                            : !isNew && <><FaCheck /> Guardado</>}
                    </span>
                    <button
                        className="rm-btn rm-btn-primary rm-btn-lg"
                        onClick={handleSave}
                        disabled={loading || (!isDirty && !isNew)}
                    >
                        <FaSave /> {loading ? 'Guardando…' : 'Guardar rutina'}
                    </button>
                </div>
            </footer>
        </div>
    )
}

export default WeeklyView
