import React, { useContext, useMemo, useState } from 'react'
import { RoutineContext } from '../../context/RoutineContext'
import { FaSearch, FaPlus, FaBook } from 'react-icons/fa'
import { normalizeText } from './utils'

/**
 * Buscador inline para agregar ejercicios al día seleccionado.
 * Click o Enter agrega; si no existe, ofrece crearlo y agregarlo en el mismo paso.
 * La lista queda abierta para agregar varios seguidos.
 */
const ExercisePicker = ({ id = 'rm-picker-input', inputRef, label, placeholder = 'Buscá o escribí un ejercicio nuevo…', usedIds = [], usedLabel = 'Ya en este día', onPick, onCreate, onOpenCatalog, compact = false }) => {
    const { exercises } = useContext(RoutineContext)
    const [query, setQuery] = useState('')
    const [open, setOpen] = useState(false)
    const [highlight, setHighlight] = useState(0)
    const [creating, setCreating] = useState(false)

    const q = normalizeText(query)
    const results = useMemo(
        () => exercises.filter(ex => !q || normalizeText(ex.nombre).includes(q)),
        [exercises, q]
    )
    const exactMatch = results.some(ex => normalizeText(ex.nombre) === q)
    const canCreate = q.length > 0 && !exactMatch
    const optionCount = results.length + (canCreate ? 1 : 0)

    const pick = (ex) => {
        onPick(ex)
        setQuery('')
        setHighlight(0)
        inputRef.current?.focus()
    }

    const create = async () => {
        if (!canCreate || creating) return
        setCreating(true)
        const ok = await onCreate(query.trim())
        setCreating(false)
        if (ok) {
            setQuery('')
            setHighlight(0)
            inputRef.current?.focus()
        }
    }

    const choose = (index) => {
        if (index < results.length) pick(results[index])
        else if (canCreate) create()
    }

    const onKeyDown = (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault()
            setOpen(true)
            setHighlight(h => Math.min(h + 1, optionCount - 1))
        } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setHighlight(h => Math.max(h - 1, 0))
        } else if (e.key === 'Enter') {
            e.preventDefault()
            if (optionCount > 0) choose(Math.min(highlight, optionCount - 1))
        } else if (e.key === 'Escape') {
            e.stopPropagation()
            if (query) setQuery('')
            else {
                setOpen(false)
                inputRef.current?.blur()
            }
        }
    }

    return (
        <div className={`rm-picker ${compact ? 'rm-picker-compact' : ''}`}>
            {label && (
                <label className="rm-picker-label" htmlFor={id}>
                    <FaPlus /> {label}
                </label>
            )}
            <div className="rm-picker-box">
                <div className="rm-picker-input">
                    <FaSearch aria-hidden="true" />
                    <input
                        id={id}
                        ref={inputRef}
                        type="text"
                        autoComplete="off"
                        placeholder={placeholder}
                        value={query}
                        role="combobox"
                        aria-expanded={open}
                        aria-controls={`${id}-list`}
                        onChange={(e) => {
                            setQuery(e.target.value)
                            setHighlight(0)
                            setOpen(true)
                        }}
                        onFocus={() => setOpen(true)}
                        onBlur={() => setOpen(false)}
                        onKeyDown={onKeyDown}
                    />
                    {onOpenCatalog && <button
                        type="button"
                        className="rm-link"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={onOpenCatalog}
                        title="Administrar el catálogo de ejercicios"
                    >
                        <FaBook /> <span>Catálogo</span>
                    </button>}
                </div>

                {open && (
                    <ul id={`${id}-list`} className="rm-picker-list" role="listbox">
                        {results.map((ex, i) => {
                            const hints = [
                                ex.repeticiones && `${ex.repeticiones} reps`,
                                ex.descanso && `${ex.descanso} desc.`,
                                ex.peso && `${ex.peso} kg`,
                                ex.tiempo && ex.tiempo,
                            ].filter(Boolean).join(' · ')
                            return (
                                <li
                                    key={ex.id}
                                    role="option"
                                    aria-selected={i === highlight}
                                    className={i === highlight ? 'highlight' : ''}
                                    onMouseDown={(e) => e.preventDefault()}
                                    onMouseEnter={() => setHighlight(i)}
                                    onClick={() => pick(ex)}
                                >
                                    <span className="rm-picker-name">{ex.nombre}</span>
                                    {hints && <small>{hints}</small>}
                                    {usedIds.includes(ex.id) && <span className="rm-tag">{usedLabel}</span>}
                                    <FaPlus className="rm-picker-plus" aria-hidden="true" />
                                </li>
                            )
                        })}

                        {canCreate && (
                            <li
                                role="option"
                                aria-selected={highlight === results.length}
                                className={`rm-picker-create ${highlight === results.length ? 'highlight' : ''}`}
                                onMouseDown={(e) => e.preventDefault()}
                                onMouseEnter={() => setHighlight(results.length)}
                                onClick={create}
                            >
                                <FaPlus />
                                {creating ? 'Creando…' : <>Crear <strong>“{query.trim()}”</strong> y agregarlo</>}
                            </li>
                        )}

                        {optionCount === 0 && (
                            <li className="rm-picker-empty">
                                El catálogo está vacío. Escribí un nombre para crear el primer ejercicio.
                            </li>
                        )}
                    </ul>
                )}
            </div>
        </div>
    )
}

export default ExercisePicker
