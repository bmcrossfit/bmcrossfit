// components/Functions/Functions.jsx
import React, { useState, useCallback } from 'react'
import AddClient from '../AddClient/AddClient'
import Search from '../Search/Search'
import { FaUserPlus } from "react-icons/fa"
import './Functions.css'

const Functions = ({ onSearchUpdate, filtroEstado, onFilterChange, filtroTrainer, onTrainerChange }) => {
    const [showModal, setShowModal] = useState(false)

    const buscarClientes = useCallback((termino) => {
        if (onSearchUpdate) onSearchUpdate(termino)
    }, [onSearchUpdate])

    const limpiarBusqueda = useCallback(() => {
        if (onSearchUpdate) onSearchUpdate("")
    }, [onSearchUpdate])

    const handleCloseModal = () => setShowModal(false)

    return (
        <div className="functions-container">
            <div className="functions-header">
                <div className="action-buttons">
                    <button
                        className="btn-toolbar btn-primary"
                        onClick={() => setShowModal(true)}
                        title="Agregar Nuevo Cliente"
                    >
                        <FaUserPlus size={20} />
                        <span>Agregar Cliente</span>
                    </button>
                </div>

                <Search
                    onBuscar={buscarClientes}
                    onLimpiar={limpiarBusqueda}
                    filtroEstado={filtroEstado}
                    onFilterChange={onFilterChange}
                    filtroTrainer={filtroTrainer}
                    onTrainerChange={onTrainerChange}
                />
            </div>

            {showModal && (
                <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) handleCloseModal() }}>
                    <div
                        className="modal-content"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="add-client-title"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h2 id="add-client-title">
                                <FaUserPlus className="modal-title-icon" />
                                Agregar Nuevo Cliente
                            </h2>
                            <button
                                className="modal-close"
                                onClick={handleCloseModal}
                                aria-label="Cerrar"
                            >
                                &times;
                            </button>
                        </div>
                        <div className="modal-body">
                            <AddClient onClose={handleCloseModal} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Functions
