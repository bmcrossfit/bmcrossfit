// Buttons.js actualizado
import React, { useState, useContext } from 'react'
import { createPortal } from 'react-dom'
import { ClientContext } from '../../context/ClientContext'
import './Buttons.css'
import { FaPen, FaTrash, FaCalendarPlus, FaKey } from 'react-icons/fa'
import EditClient from '../EditClient/EditClient'
import AccessModal from '../Access/AccessModal'
import { PaymentSelect } from '../PaymentMethod/PaymentMethod'
import { AUTH_ENABLED } from '../../config'

const Buttons = ({ client, onClientUpdated }) => {
    const {
        eliminarCliente,
        extenderSuscripcion,
        extenderDesdeUltimaFecha,
        loading
    } = useContext(ClientContext)

    const [showEditModal, setShowEditModal] = useState(false)
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [showAccessModal, setShowAccessModal] = useState(false)
    const [showExtendModal, setShowExtendModal] = useState(false)
    const [metodoPago, setMetodoPago] = useState('')

    // Iniciar edición (abrir modal)
    const handleStartEdit = () => {
        setShowEditModal(true)
    }

    // Cerrar modal
    const handleCloseModal = () => {
        setShowEditModal(false)
    }

    // Callback éxito
    const handleEditSuccess = () => {
        if (onClientUpdated) onClientUpdated()
        setShowEditModal(false)
    }

    // Renovación: se abre un modal que pide cómo pagó (viene marcada la última forma de pago)
    const handleOpenExtend = () => {
        setMetodoPago(client.metodoPago || '')
        setShowExtendModal(true)
    }

    const handleExtendMonth = async () => {
        if (!metodoPago) return

        const resultado = await extenderSuscripcion(client.id, 1, metodoPago)
        setShowExtendModal(false)

        if (resultado.success) {
            alert(`✅ Suscripción extendida 1 mes\n📅 Nueva fecha de inicio: ${resultado.nuevaFechaInicio}\n📅 Nueva fecha de vencimiento: ${resultado.nuevaFechaFin}`)
            if (onClientUpdated) onClientUpdated()
        } else {
            alert(`❌ Error: ${resultado.message}`)
        }
    }

    // Eliminar cliente
    // Eliminar cliente (Lógica ejecutada tras confirmar en modal)
    const handleDelete = async () => {
        const resultado = await eliminarCliente(client.id)

        if (resultado.success) {
            // alert('Cliente eliminado correctamente') // Optional: Toast notification instead?
            setShowDeleteModal(false)
            if (onClientUpdated) onClientUpdated()
        } else {
            alert(`Error: ${resultado.message}`)
        }
    }


    return (
        <>
            <div className="buttons-container">
                <button
                    className="btn btn-edit"
                    onClick={handleStartEdit}
                    disabled={loading}
                    title="Editar cliente"
                >
                    <FaPen />
                    <span className="btn-label">Editar</span>
                </button>
                <button
                    className="btn btn-extend"
                    onClick={handleOpenExtend}
                    disabled={loading}
                    title="Extender 1 mes"
                >
                    <FaCalendarPlus />
                    <span className="btn-label">+1 Mes</span>
                </button>
                {AUTH_ENABLED && (
                    <button
                        className={`btn btn-access ${client.authUid ? 'linked' : ''}`}
                        onClick={() => setShowAccessModal(true)}
                        disabled={loading}
                        title={client.authUid ? `Tiene acceso (${client.email})` : 'Crear acceso para el cliente'}
                    >
                        <FaKey />
                        <span className="btn-label">Acceso</span>
                    </button>
                )}
                <button
                    className="btn btn-delete"
                    onClick={() => setShowDeleteModal(true)}
                    disabled={loading}
                    title="Eliminar cliente"
                >
                    <FaTrash />
                    <span className="btn-label">Eliminar</span>
                </button>
            </div>

            {showAccessModal && <AccessModal client={client} onClose={() => setShowAccessModal(false)} />}

            {/* Modal de renovación: pide la forma de pago */}
            {showExtendModal && createPortal(
                <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowExtendModal(false) }}>
                    <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="extend-title" style={{ maxWidth: 460 }}>
                        <div className="modal-header">
                            <h2 id="extend-title"><FaCalendarPlus className="modal-title-icon" /> Renovar 1 mes</h2>
                            <button className="modal-close" onClick={() => setShowExtendModal(false)} aria-label="Cerrar">&times;</button>
                        </div>
                        <div className="modal-body">
                            <p className="extend-text">
                                Renovar la suscripción de <strong>{client.nombre} {client.apellido}</strong>.
                                La fecha de inicio pasa a hoy y el vencimiento a dentro de 30 días.
                            </p>
                            <span id="extend-pago-label" className="extend-label">¿Cómo pagó?</span>
                            <PaymentSelect value={metodoPago} onChange={setMetodoPago} disabled={loading} labelledBy="extend-pago-label" />
                            <div className="form-actions extend-actions">
                                <button type="button" className="btn-cancel" onClick={() => setShowExtendModal(false)} disabled={loading}>
                                    Cancelar
                                </button>
                                <button type="button" className="btn-submit" onClick={handleExtendMonth} disabled={loading || !metodoPago}>
                                    <FaCalendarPlus /> {loading ? 'Renovando...' : 'Confirmar'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Modal de edición */}
            {showEditModal && createPortal(
                <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) handleCloseModal() }}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{client.nombre} {client.apellido}</h2>
                            <button
                                className="modal-close"
                                onClick={handleCloseModal}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="modal-body">
                            <EditClient
                                client={client}
                                onSuccess={handleEditSuccess}
                                onClose={handleCloseModal}
                            />
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Modal de Confirmación de Eliminación */}
            {showDeleteModal && createPortal(
                <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowDeleteModal(false) }}>
                    <div className="modal-content" style={{ maxWidth: '400px' }} onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Eliminar Cliente</h2>
                            <button
                                className="modal-close"
                                onClick={() => setShowDeleteModal(false)}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="modal-body">
                            <p style={{ color: '#cbd5e0', marginBottom: '20px', fontSize: '15px' }}>
                                ¿Estás seguro de que quieres eliminar a <strong>{client.nombre} {client.apellido}</strong>?
                                <br />
                                <span style={{ fontSize: '13px', color: '#fc8181', marginTop: '10px', display: 'block' }}>
                                    Esta acción no se puede deshacer.
                                </span>
                            </p>
                            <div className="form-actions" style={{ justifyContent: 'flex-end', marginTop: '0' }}>
                                <button
                                    className="btn-submit"
                                    onClick={() => setShowDeleteModal(false)}
                                    style={{ background: '#4a5568', boxShadow: 'none' }}
                                >
                                    Cancelar
                                </button>
                                <button
                                    className="btn-cancel"
                                    onClick={handleDelete}
                                >
                                    <FaTrash size={14} /> Eliminar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </>
    )
}

export default Buttons