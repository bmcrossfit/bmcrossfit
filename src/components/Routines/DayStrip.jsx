import React, { useContext } from 'react'
import { RoutineContext } from '../../context/RoutineContext'
import { DAYS, countExercises } from '../../context/routineConstants'
import { FaDumbbell, FaPlus, FaMoon } from 'react-icons/fa'
import { plural } from './utils'

const DayStrip = ({ selectedDay, onSelectDay, onToggleDay, onAddToDay }) => {
    const { currentRoutine, activeDays } = useContext(RoutineContext)

    return (
        <div className="rm-days" role="tablist" aria-label="Días de la semana">
            {DAYS.map(d => {
                const count = countExercises(currentRoutine.dias[d.key])
                const active = activeDays.includes(d.key)
                const selected = selectedDay === d.key

                return (
                    <div
                        key={d.key}
                        role="tab"
                        tabIndex={0}
                        aria-selected={selected}
                        aria-label={`${d.label}: ${active ? plural(count, 'ejercicio') : 'descanso'}`}
                        className={`rm-day ${active ? 'is-active' : ''} ${selected ? 'is-selected' : ''}`}
                        onClick={() => onSelectDay(d.key)}
                        onKeyDown={(e) => {
                            if (e.target !== e.currentTarget) return
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault()
                                onSelectDay(d.key)
                            }
                        }}
                    >
                        <div className="rm-day-head">
                            <span className="rm-day-name">{d.short}</span>
                            <button
                                type="button"
                                role="switch"
                                aria-checked={active}
                                aria-label={`${d.label}: ${active ? 'día de entrenamiento' : 'día de descanso'}`}
                                title={active ? 'Marcar como descanso' : 'Marcar como día de entrenamiento'}
                                className={`rm-switch ${active ? 'on' : ''}`}
                                onClick={(e) => {
                                    e.stopPropagation()
                                    onToggleDay(d.key)
                                }}
                            >
                                <span />
                            </button>
                        </div>

                        <div className="rm-day-body">
                            {active ? <FaDumbbell className="rm-day-icon" /> : <FaMoon className="rm-day-icon" />}
                            <span className="rm-day-count">
                                {active ? (count ? plural(count, 'ejercicio') : 'Sin ejercicios') : 'Descanso'}
                            </span>
                            <span className="rm-day-count-short" aria-hidden="true">{active ? count : '–'}</span>
                            {active && (
                                <button
                                    type="button"
                                    className="rm-day-add"
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        onAddToDay(d.key)
                                    }}
                                >
                                    <FaPlus /> Agregar
                                </button>
                            )}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}

export default DayStrip
