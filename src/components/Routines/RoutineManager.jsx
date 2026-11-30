import React, { useCallback, useContext, useEffect, useRef, useState } from 'react'
import { RoutineContext } from '../../context/RoutineContext'
import WeeklyView from './WeeklyView'
import ExerciseList from './ExerciseList'
import ConfirmationModal from './ConfirmationModal'
import Toast from './Toast'
import { FaRegCalendarAlt, FaDumbbell, FaTimes } from 'react-icons/fa'
import { MdOutlineEditCalendar } from 'react-icons/md'
import './Routines.css'

const RoutineManager = ({ onClose }) => {
    const { isDirty, saveRoutine, discardChanges } = useContext(RoutineContext)
    const [activeTab, setActiveTab] = useState('weekly') // weekly | exercises
    const [dialog, setDialog] = useState(null)
    const [toast, setToast] = useState(null)
    const toastTimer = useRef(null)

    // --- Notificaciones (toast) ---
    const notify = useCallback((message, { type = 'success', action } = {}) => {
        clearTimeout(toastTimer.current)
        setToast({ message, type, action, key: Date.now() })
        toastTimer.current = setTimeout(() => setToast(null), action ? 6000 : 3500)
    }, [])

    useEffect(() => () => clearTimeout(toastTimer.current), [])

    // --- Guardar ---
    const handleSave = useCallback(async () => {
        const result = await saveRoutine()
        if (result.success) {
            notify('Rutina guardada correctamente')
        } else {
            notify(result.error || 'No se pudo guardar la rutina', { type: 'error' })
        }
        return result.success
    }, [saveRoutine, notify])

    // Ejecuta `action` y, si hay cambios sin guardar, primero pregunta qué hacer
    const guard = useCallback((action, { continueLabel = 'Guardar y continuar', discardLabel = 'Descartar cambios' } = {}) => {
        if (!isDirty) {
            action()
            return
        }
        setDialog({
            title: 'Tenés cambios sin guardar',
            message: 'Si continuás sin guardar, vas a perder los cambios de esta rutina.',
            actions: [
                { label: 'Seguir editando', variant: 'ghost', onClick: () => setDialog(null) },
                {
                    label: discardLabel, variant: 'danger', onClick: () => {
                        discardChanges()
                        setDialog(null)
                        action()
                    }
                },
                {
                    label: continueLabel, variant: 'primary', onClick: async () => {
                        setDialog(null)
                        if (await handleSave()) action()
                    }
                },
            ]
        })
    }, [isDirty, discardChanges, handleSave])

    const requestClose = useCallback(() => {
        guard(onClose, { continueLabel: 'Guardar y cerrar', discardLabel: 'Salir sin guardar' })
    }, [guard, onClose])

    // Atajos: Esc cierra, Ctrl/Cmd+S guarda
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape' && !dialog) {
                // Si hay un desplegable abierto, que lo cierre él primero
                if (document.activeElement?.closest?.('.rm-picker, .rm-popover')) return
                requestClose()
            }
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
                e.preventDefault()
                if (activeTab === 'weekly') handleSave()
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [requestClose, handleSave, dialog, activeTab])

    // Aviso del navegador al recargar/cerrar la pestaña con cambios sin guardar
    useEffect(() => {
        if (!isDirty) return
        const onBeforeUnload = (e) => {
            e.preventDefault()
            e.returnValue = ''
        }
        window.addEventListener('beforeunload', onBeforeUnload)
        return () => window.removeEventListener('beforeunload', onBeforeUnload)
    }, [isDirty])

    return (
        <div className="rm-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) requestClose() }}>
            <div className="rm-modal" role="dialog" aria-modal="true" aria-labelledby="rm-title">
                <header className="rm-header">
                    <div className="rm-title">
                        <MdOutlineEditCalendar className="rm-title-icon" aria-hidden="true" />
                        <div>
                            <h2 id="rm-title">Gestión de Rutinas</h2>
                            <p>Creá y planificá rutinas semanales o administrá el catálogo de ejercicios.</p>
                        </div>
                    </div>

                    <div className="rm-tabs" role="tablist">
                        <button
                            role="tab"
                            aria-selected={activeTab === 'weekly'}
                            className={`rm-tab ${activeTab === 'weekly' ? 'active' : ''}`}
                            onClick={() => setActiveTab('weekly')}
                        >
                            <FaRegCalendarAlt /> <span>Planificación semanal</span>
                        </button>
                        <button
                            role="tab"
                            aria-selected={activeTab === 'exercises'}
                            className={`rm-tab ${activeTab === 'exercises' ? 'active' : ''}`}
                            onClick={() => setActiveTab('exercises')}
                        >
                            <FaDumbbell /> <span>Catálogo de ejercicios</span>
                        </button>
                    </div>

                    <button className="rm-close" onClick={requestClose} aria-label="Cerrar">
                        <FaTimes />
                    </button>
                </header>

                {activeTab === 'weekly'
                    ? <WeeklyView onSave={handleSave} guard={guard} notify={notify} setDialog={setDialog} onOpenCatalog={() => setActiveTab('exercises')} />
                    : <ExerciseList notify={notify} setDialog={setDialog} />}

                <ConfirmationModal dialog={dialog} onClose={() => setDialog(null)} />
                <Toast toast={toast} onDismiss={() => setToast(null)} />
            </div>
        </div>
    )
}

export default RoutineManager
