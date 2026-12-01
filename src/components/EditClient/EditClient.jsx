import { capitalizar } from '../../utils/text'
import React, { useState, useContext } from 'react'
import { ClientContext } from '../../context/ClientContext'
import './EditClient.css'
import RoutineSelect from '../RoutineSelect/RoutineSelect'
import { PaymentSelect } from '../PaymentMethod/PaymentMethod'
import { TRAINERS } from '../PaymentMethod/trainers'
import { FaUserTie } from 'react-icons/fa'

const EditClient = ({ client, onSuccess, onClose }) => {
    const { actualizarCliente } = useContext(ClientContext)

    // Función para formatear fecha para el input type="date"
    const formatDateForInput = (dateString) => {
        if (!dateString) return ''
        try {
            const date = new Date(dateString)
            if (isNaN(date.getTime())) return ''
            return date.toISOString().split('T')[0]
        } catch {
            return ''
        }
    }

    const [formData, setFormData] = useState({
        nombre: client.nombre || '',
        apellido: client.apellido || '',
        dni: client.dni || '',
        disciplina: client.disciplina || '',
        fechaInicio: formatDateForInput(client.fechaInicio),
        fechaFin: formatDateForInput(client.fechaFin),
        rutinaId: client.rutinaId || '',
        metodoPago: client.metodoPago || '',
        entrenador: client.entrenador || ''
    })
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData({
            ...formData,
            [name]: value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        // Validaciones básicas
        if (!formData.nombre.trim() || !formData.apellido.trim()) {
            alert('Por favor complete: Nombre y Apellido')
            setLoading(false)
            return
        }

        // Validar DNI (opcional; si se carga, solo números)
        if (formData.dni.trim() && !/^\d+$/.test(formData.dni.trim())) {
            alert('El DNI debe contener solo números')
            setLoading(false)
            return
        }

        const datosActualizados = {
            nombre: capitalizar(formData.nombre),
            apellido: capitalizar(formData.apellido),
            dni: formData.dni.trim(),
            disciplina: formData.disciplina || '',
            fechaInicio: formData.fechaInicio || '',
            fechaFin: formData.fechaFin || '',
            rutinaId: formData.rutinaId || '',
            metodoPago: formData.metodoPago || '',
            entrenador: formData.entrenador || ''
        }

        const resultado = await actualizarCliente(client.id, datosActualizados)

        if (resultado.success) {
            if (onSuccess) {
                onSuccess()
            }
            if (onClose) {
                onClose()
            }
        } else {
            alert(`Error: ${resultado.message}`)
        }

        setLoading(false)
    }

    const handleCancel = () => {
        if (onClose) {
            onClose()
        }
    }

    return (
        <div className="form-container">

            <form onSubmit={handleSubmit} className="cliente-form">
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="nombre">Nombre *</label>
                        <input
                            type="text"
                            id="nombre"
                            name="nombre"
                            value={formData.nombre}
                            onChange={handleChange}
                            required
                            placeholder="Ingrese nombre"
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="apellido">Apellido *</label>
                        <input
                            type="text"
                            id="apellido"
                            name="apellido"
                            value={formData.apellido}
                            onChange={handleChange}
                            required
                            placeholder="Ingrese apellido"
                            disabled={loading}
                        />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="dni">DNI <span className="optional">(opcional)</span></label>
                        <input
                            type="text"
                            id="dni"
                            name="dni"
                            value={formData.dni}
                            onChange={handleChange}
                            placeholder="Ingrese DNI"
                            pattern="\d*"
                            title="Solo se permiten números"
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="disciplina">Disciplina</label>
                        <select
                            id="disciplina"
                            name="disciplina"
                            value={formData.disciplina}
                            onChange={handleChange}
                            disabled={loading}
                        >
                            <option value="">Seleccione disciplina</option>
                            <option value="Musculación">Musculación</option>
                            <option value="Crossfit">Crossfit</option>
                            <option value="Funcional">Funcional</option>
                        </select>
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="fechaInicio">Fecha de Inicio</label>
                        <input
                            type="date"
                            id="fechaInicio"
                            name="fechaInicio"
                            value={formData.fechaInicio}
                            onChange={handleChange}
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="fechaFin">Fecha de Fin</label>
                        <input
                            type="date"
                            id="fechaFin"
                            name="fechaFin"
                            value={formData.fechaFin}
                            onChange={handleChange}
                            disabled={loading}
                        />
                    </div>
                </div>

                <div className="form-row form-row-single">
                    <div className="form-group">
                        <label htmlFor="entrenador">Personal trainer</label>
                        <div className="input-icon">
                            <FaUserTie />
                            <select
                                id="entrenador"
                                name="entrenador"
                                value={formData.entrenador}
                                onChange={handleChange}
                                disabled={loading}
                            >
                                <option value="">Sin asignar</option>
                                {TRAINERS.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="form-row form-row-single">
                    <div className="form-group">
                        <span id="pago-label" className="form-label">Forma de pago</span>
                        <PaymentSelect
                            value={formData.metodoPago}
                            onChange={(metodoPago) => setFormData({ ...formData, metodoPago })}
                            disabled={loading}
                            labelledBy="pago-label"
                        />
                    </div>
                </div>

                <div className="form-row form-row-single">
                    <div className="form-group">
                        <label htmlFor="rutinaId">Rutina asignada</label>
                        <RoutineSelect
                            value={formData.rutinaId}
                            onChange={handleChange}
                            disciplina={formData.disciplina}
                            disabled={loading}
                        />
                    </div>
                </div>

                <div className="form-actions">
                    <button
                        type="submit"
                        className="btn-submit"
                        disabled={loading}
                    >
                        {loading ? 'Guardando...' : 'Guardar Cambios'}
                    </button>
                    <button
                        type="button"
                        className="btn-cancel"
                        onClick={handleCancel}
                        disabled={loading}
                    >
                        Cancelar
                    </button>
                </div>
            </form>
        </div>
    )
}

export default EditClient
