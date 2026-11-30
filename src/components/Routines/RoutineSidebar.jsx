import React, { useContext, useMemo, useState } from 'react'
import { RoutineContext } from '../../context/RoutineContext'
import { DAY_KEYS, DISCIPLINES, countExercises } from '../../context/routineConstants'
import { FaPlus, FaSearch } from 'react-icons/fa'
import { normalizeText } from './utils'

const RoutineSidebar = ({ currentId, isNew, isDirty, onSelect, onNew, className = '' }) => {
    const { savedRoutines } = useContext(RoutineContext)
    const [search, setSearch] = useState('')
    const [discipline, setDiscipline] = useState('Todas')

    const list = useMemo(() => {
        const q = normalizeText(search)
        return savedRoutines.filter(r =>
            (discipline === 'Todas' || r.disciplina === discipline) &&
            (!q || normalizeText(r.nombre).includes(q))
        )
    }, [savedRoutines, search, discipline])

    return (
        <aside className={`rm-sidebar ${className}`}>
            <button className="rm-btn rm-btn-primary rm-btn-block rm-btn-lg" onClick={onNew}>
                <FaPlus /> Nueva rutina
            </button>

            <div className="rm-search">
                <FaSearch aria-hidden="true" />
                <input
                    type="search"
                    placeholder="Buscar rutina…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label="Buscar rutina"
                />
            </div>

            <div className="rm-chips" role="group" aria-label="Filtrar por disciplina">
                {['Todas', ...DISCIPLINES].map(d => (
                    <button
                        key={d}
                        className={`rm-chip ${discipline === d ? 'active' : ''}`}
                        onClick={() => setDiscipline(d)}
                        aria-pressed={discipline === d}
                    >
                        {d}
                    </button>
                ))}
            </div>

            <p className="rm-sidebar-label">Mis rutinas <span>{list.length}</span></p>

            <ul className="rm-routine-list">
                {isNew && (
                    <li>
                        <div className="rm-routine-item active" aria-current="true">
                            <span className="rm-routine-name">Nueva rutina</span>
                            <span className="rm-routine-meta">{isDirty ? 'Sin guardar' : 'En blanco'}</span>
                        </div>
                    </li>
                )}
                {list.map(r => {
                    const days = DAY_KEYS.filter(k => r.dias?.[k]?.length)
                    const total = days.reduce((acc, k) => acc + countExercises(r.dias[k]), 0)
                    const active = r.id === currentId
                    return (
                        <li key={r.id}>
                            <button
                                className={`rm-routine-item ${active ? 'active' : ''}`}
                                onClick={() => onSelect(r.id)}
                                aria-current={active ? 'true' : undefined}
                            >
                                <span className="rm-routine-name">
                                    {r.nombre}
                                    {active && isDirty && <span className="rm-dot" title="Cambios sin guardar" />}
                                </span>
                                <span className="rm-routine-meta">
                                    <span className="rm-tag">{r.disciplina}</span>
                                    {days.length} {days.length === 1 ? 'día' : 'días'} · {total} ej.
                                </span>
                            </button>
                        </li>
                    )
                })}
                {list.length === 0 && (
                    <li className="rm-empty-small">
                        {savedRoutines.length === 0
                            ? 'Todavía no hay rutinas guardadas.'
                            : 'Ninguna rutina coincide con el filtro.'}
                    </li>
                )}
            </ul>
        </aside>
    )
}

export default RoutineSidebar
