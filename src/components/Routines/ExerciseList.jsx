import React, { useState, useContext, useMemo } from 'react'
import { RoutineContext } from '../../context/RoutineContext'
import { DAY_KEYS, exerciseIdsOf } from '../../context/routineConstants'
import { FaTrash, FaPlus, FaSearch, FaDumbbell } from 'react-icons/fa'
import { normalizeText, plural } from './utils'
import './Routines.css'

const emptyExercise = { nombre: '', repeticiones: '', peso: '', tiempo: '', descanso: '' }

const ExerciseList = ({ notify, setDialog }) => {
    const { exercises, savedRoutines, addExercise, deleteExercise, loading } = useContext(RoutineContext)
    const [newExercise, setNewExercise] = useState(emptyExercise)
    const [search, setSearch] = useState('')

    // En cuántas rutinas guardadas aparece cada ejercicio
    const usage = useMemo(() => {
        const map = {}
        savedRoutines.forEach(r => {
            const ids = new Set(DAY_KEYS.flatMap(k => exerciseIdsOf(r.dias?.[k])))
            ids.forEach(id => { map[id] = (map[id] || 0) + 1 })
        })
        return map
    }, [savedRoutines])

    const filtered = useMemo(() => {
        const q = normalizeText(search)
        return exercises.filter(ex => !q || normalizeText(ex.nombre).includes(q))
    }, [exercises, search])

    const set = (field) => (e) => setNewExercise({ ...newExercise, [field]: e.target.value })

    const handleSubmit = async (e) => {
        e.preventDefault()
        const nombre = newExercise.nombre.trim()
        if (!nombre) return
        if (exercises.some(ex => normalizeText(ex.nombre) === normalizeText(nombre))) {
            notify(`“${nombre}” ya está en el catálogo`, { type: 'error' })
            return
        }
        const result = await addExercise({ ...newExercise, nombre })
        if (result.success) {
            setNewExercise(emptyExercise)
            notify(`“${nombre}” agregado al catálogo`)
        } else {
            notify('No se pudo agregar el ejercicio', { type: 'error' })
        }
    }

    const handleDeleteClick = (ex) => {
        const used = usage[ex.id] || 0
        setDialog({
            title: 'Eliminar ejercicio del catálogo',
            message: used
                ? `“${ex.nombre}” se usa en ${plural(used, 'rutina')}. Esas rutinas lo conservan, pero ya no vas a poder agregarlo a rutinas nuevas.`
                : `¿Eliminar “${ex.nombre}” del catálogo?`,
            actions: [
                { label: 'Cancelar', variant: 'ghost', onClick: () => setDialog(null) },
                {
                    label: 'Eliminar', variant: 'danger', onClick: async () => {
                        setDialog(null)
                        const result = await deleteExercise(ex.id)
                        notify(result.success ? `“${ex.nombre}” eliminado` : 'No se pudo eliminar', { type: result.success ? 'success' : 'error' })
                    }
                },
            ]
        })
    }

    return (
        <div className="rm-catalog">
            <section className="rm-card">
                <h3 className="rm-card-title"><FaPlus /> Nuevo ejercicio</h3>
                <form onSubmit={handleSubmit} className="rm-catalog-form">
                    <div className="rm-form-group rm-grow">
                        <label htmlFor="rm-ex-name">Nombre <span className="rm-req">*</span></label>
                        <input
                            id="rm-ex-name"
                            type="text"
                            placeholder="Ej.: Sentadilla búlgara"
                            value={newExercise.nombre}
                            onChange={set('nombre')}
                            required
                        />
                    </div>
                    <div className="rm-form-group rm-small">
                        <label htmlFor="rm-ex-reps">Reps sugeridas</label>
                        <input id="rm-ex-reps" type="text" placeholder="12" value={newExercise.repeticiones} onChange={set('repeticiones')} />
                    </div>
                    <div className="rm-form-group rm-small">
                        <label htmlFor="rm-ex-rest">Descanso</label>
                        <input id="rm-ex-rest" type="text" placeholder="60 s" value={newExercise.descanso} onChange={set('descanso')} />
                    </div>
                    <button type="submit" className="rm-btn rm-btn-primary" disabled={loading || !newExercise.nombre.trim()}>
                        <FaPlus /> Agregar
                    </button>
                </form>
                <p className="rm-hint">Los valores sugeridos se usan al agregar el ejercicio a una rutina (después se pueden cambiar). También podés crear ejercicios directamente desde la planificación.</p>
            </section>

            <section className="rm-card rm-catalog-list">
                <div className="rm-catalog-head">
                    <h3 className="rm-card-title"><FaDumbbell /> Catálogo <span className="rm-count">{exercises.length}</span></h3>
                    <div className="rm-search">
                        <FaSearch aria-hidden="true" />
                        <input
                            type="search"
                            placeholder="Buscar ejercicio…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            aria-label="Buscar ejercicio"
                        />
                    </div>
                </div>

                {filtered.length === 0 ? (
                    <p className="rm-empty-small">
                        {exercises.length === 0 ? 'No hay ejercicios registrados.' : 'Ningún ejercicio coincide con la búsqueda.'}
                    </p>
                ) : (
                    <ul className="rm-catalog-grid">
                        {filtered.map(ex => {
                            const details = [
                                ex.repeticiones && `${ex.repeticiones} reps`,
                                ex.descanso && `${ex.descanso} desc.`,
                                ex.peso && `${ex.peso} kg`,
                                ex.tiempo && ex.tiempo,
                                // Retrocompatibilidad con un campo viejo
                                ex.pesoTiempo && !ex.peso && !ex.tiempo && ex.pesoTiempo,
                            ].filter(Boolean).join(' · ')
                            const used = usage[ex.id] || 0
                            return (
                                <li key={ex.id} className="rm-catalog-item">
                                    <div>
                                        <strong>{ex.nombre}</strong>
                                        <span className="rm-muted">
                                            {details || 'Sin valores sugeridos'}
                                            {used > 0 && ` · en ${plural(used, 'rutina')}`}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => handleDeleteClick(ex)}
                                        className="rm-icon-btn danger"
                                        title="Eliminar ejercicio"
                                        aria-label={`Eliminar ${ex.nombre}`}
                                    >
                                        <FaTrash />
                                    </button>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </section>
        </div>
    )
}

export default ExerciseList
