import React, { useEffect, useRef } from 'react'
import './Routines.css'

/**
 * Diálogo de confirmación dentro del gestor de rutinas.
 * dialog = { title, message, actions: [{ label, variant: 'primary'|'danger'|'ghost', onClick }] }
 */
const ConfirmationModal = ({ dialog, onClose }) => {
    const lastBtn = useRef(null)

    useEffect(() => {
        if (!dialog) return
        lastBtn.current?.focus()
        const onKey = (e) => {
            if (e.key === 'Escape') {
                e.stopPropagation()
                onClose()
            }
        }
        window.addEventListener('keydown', onKey, true)
        return () => window.removeEventListener('keydown', onKey, true)
    }, [dialog, onClose])

    if (!dialog) return null

    return (
        <div className="rm-dialog-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
            <div className="rm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="rm-dialog-title">
                <h3 id="rm-dialog-title">{dialog.title}</h3>
                {dialog.message && <p>{dialog.message}</p>}
                <div className="rm-dialog-actions">
                    {dialog.actions.map((a, i) => (
                        <button
                            key={a.label}
                            ref={i === dialog.actions.length - 1 ? lastBtn : null}
                            className={`rm-btn rm-btn-${a.variant || 'ghost'}`}
                            onClick={a.onClick}
                        >
                            {a.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default ConfirmationModal
