import React, { useEffect, useRef, useState } from 'react'
import { DAYS } from '../../context/routineConstants'
import { plural } from './utils'

// ---------- Menú para copiar a otros días ----------
export const CopyMenu = ({ excludeDay, title, onConfirm, children, buttonClass, buttonTitle }) => {
    const [open, setOpen] = useState(false)
    const [targets, setTargets] = useState([])
    const ref = useRef(null)

    useEffect(() => {
        if (!open) return
        const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
        document.addEventListener('mousedown', onDown)
        return () => document.removeEventListener('mousedown', onDown)
    }, [open])

    const toggle = (day) =>
        setTargets(t => (t.includes(day) ? t.filter(d => d !== day) : [...t, day]))

    return (
        <div className="rm-popover-anchor" ref={ref}>
            <button
                type="button"
                className={buttonClass}
                title={buttonTitle}
                aria-expanded={open}
                onClick={() => { setOpen(o => !o); setTargets([]) }}
            >
                {children}
            </button>
            {open && (
                <div
                    className="rm-popover"
                    role="dialog"
                    aria-label={title}
                    onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false) } }}
                >
                    <p className="rm-popover-title">{title}</p>
                    <div className="rm-popover-days">
                        {DAYS.filter(d => d.key !== excludeDay).map(d => (
                            <label key={d.key} className={`rm-check ${targets.includes(d.key) ? 'checked' : ''}`}>
                                <input
                                    type="checkbox"
                                    checked={targets.includes(d.key)}
                                    onChange={() => toggle(d.key)}
                                />
                                {d.short}
                            </label>
                        ))}
                    </div>
                    <button
                        type="button"
                        className="rm-btn rm-btn-primary rm-btn-block"
                        disabled={targets.length === 0}
                        onClick={() => { onConfirm(targets); setOpen(false) }}
                    >
                        Copiar {targets.length > 0 && `a ${plural(targets.length, 'día')}`}
                    </button>
                </div>
            )}
        </div>
    )
}

// ---------- Campo numérico/texto compacto ----------
export const Field = ({ label, value, onChange, suffix, placeholder, inputMode = 'text', width }) => (
    <label className="rm-field">
        <span className="rm-field-label">{label}</span>
        <span className="rm-field-input">
            <input
                type="text"
                inputMode={inputMode}
                value={value ?? ''}
                placeholder={placeholder}
                onChange={(e) => onChange(e.target.value)}
                style={width ? { width } : undefined}
            />
            {suffix && <em>{suffix}</em>}
        </span>
    </label>
)

// ---------- Peso progresivo: un campo por serie / ronda ----------
// labels: etiqueta corta de cada campo (S1, R2, M5…). onAdd/onRemove: solo si la cantidad es libre
export const ProgressiveWeight = ({ title, values, labels, onChange, onAdd, onRemove }) => (
    <div className="rm-field rm-prog">
        <span className="rm-field-label">{title}</span>
        <div className="rm-prog-inputs">
            {values.map((v, i) => (
                <label key={i} className="rm-field-input rm-prog-input" title={labels[i]}>
                    <small>{labels[i]}</small>
                    <input
                        type="text"
                        inputMode="decimal"
                        value={v}
                        placeholder="—"
                        aria-label={`Peso ${labels[i]}`}
                        onChange={(e) => onChange(values.map((x, j) => (j === i ? e.target.value : x)))}
                    />
                </label>
            ))}
            {onRemove && (
                <button type="button" className="rm-prog-step" onClick={onRemove} disabled={values.length <= 2} aria-label="Quitar ronda" title="Quitar ronda">−</button>
            )}
            {onAdd && (
                <button type="button" className="rm-prog-step" onClick={onAdd} aria-label="Agregar ronda" title="Agregar ronda">+</button>
            )}
        </div>
    </div>
)
