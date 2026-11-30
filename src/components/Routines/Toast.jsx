import React from 'react'
import { FaCheckCircle, FaExclamationCircle, FaTimes } from 'react-icons/fa'

// toast = { message, type: 'success'|'error'|'info', action?: { label, onClick }, key }
const Toast = ({ toast, onDismiss }) => {
    if (!toast) return null
    const Icon = toast.type === 'error' ? FaExclamationCircle : FaCheckCircle

    return (
        <div key={toast.key} className={`rm-toast rm-toast-${toast.type}`} role="status" aria-live="polite">
            <Icon className="rm-toast-icon" />
            <span>{toast.message}</span>
            {toast.action && (
                <button
                    className="rm-toast-action"
                    onClick={() => {
                        toast.action.onClick()
                        onDismiss()
                    }}
                >
                    {toast.action.label}
                </button>
            )}
            <button className="rm-toast-close" onClick={onDismiss} aria-label="Cerrar aviso">
                <FaTimes />
            </button>
        </div>
    )
}

export default Toast
