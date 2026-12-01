import { capitalizar } from '../../utils/text'
import React, { useState, useContext } from 'react'
import { ClientContext } from '../../context/ClientContext'
import './AddClient.css'
import RoutineSelect from '../RoutineSelect/RoutineSelect'
import { PaymentSelect } from '../PaymentMethod/PaymentMethod'
import { FaUser, FaIdCard, FaDumbbell, FaRegCalendarAlt, FaInfoCircle, FaUserPlus, FaBroom, FaTimes, FaUserTie } from 'react-icons/fa'
import { TRAINERS } from '../PaymentMethod/trainers'

// Fecha actual en formato YYYY-MM-DD (hora local)
const getTodayDate = () => {
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

const emptyForm = () => ({
    nombre: '',
    apellido: '',
    dni: '',
    disciplina: '',
    fechaInicio: getTodayDate(),
    fechaFin: '',
    rutinaId: '',
    metodoPago: '',
    entrenador: ''
})

const AddClient = ({ onSuccess, onClose }) => {
    const { agregarCliente } = useContext(ClientContext)
    const [formData, setFormData] = useState(emptyForm)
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

        // Calcular fecha fin si solo se ingresa fecha inicio (30 días después)
        let fechaFin = formData.fechaFin
        if (formData.fechaInicio && !formData.fechaFin) {
            const fechaInicio = new Date(formData.fechaInicio)
            fechaInicio.setDate(fechaInicio.getDate() + 30)
            fechaFin = fechaInicio.toISOString().split('T')[0]
        }

        const nuevoCliente = {
            nombre: capitalizar(formData.nombre),
            apellido: capitalizar(formData.apellido),
            dni: formData.dni.trim(),
            disciplina: formData.disciplina || '',
            fechaInicio: formData.fechaInicio || '',
            fechaFin: fechaFin || '',
            rutinaId: formData.rutinaId || '',
            metodoPago: formData.metodoPago || '',
            entrenador: formData.entrenador || ''
        }

        const resultado = await agregarCliente(nuevoCliente)

        if (resultado.success) {
            setFormData(emptyForm())
            if (onSuccess) onSuccess(resultado)
            if (onClose) onClose()
        } else {
            alert(`Error: ${resultado.message}`)
        }

        setLoading(false)
    }

    const handleReset = () => {
        setFormData(emptyForm())
    }

    const handleCancel = () => {
        if (onClose) onClose()
    }

    return (
        <div className="form-container">
            <form onSubmit={handleSubmit} className="cliente-form">
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="nombre">Nombre <span className="required">*</span></label>
                        <div className="input-icon">
                            <FaUser />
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
                    </div>

                    <div className="form-group">
                        <label htmlFor="apellido">Apellido <span className="required">*</span></label>
                        <div className="input-icon">
                            <FaUser />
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
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="dni">DNI <span className="optional">(opcional)</span></label>
                        <div className="input-icon">
                            <FaIdCard />
                            <input
                                type="text"
                                id="dni"
                                name="dni"
                                value={formData.dni}
                                onChange={handleChange}
                                placeholder="Ingrese DNI"
                                pattern="\d*"
                                inputMode="numeric"
                                title="Solo se permiten números"
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="disciplina">Disciplina <span className="required">*</span></label>
                        <div className="input-icon">
                            <FaDumbbell />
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
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="fechaInicio">Fecha de Inicio <span className="required">*</span></label>
                        <div className="input-icon">
                            <FaRegCalendarAlt />
                            <input
                                type="date"
                                id="fechaInicio"
                                name="fechaInicio"
                                value={formData.fechaInicio}
                                onChange={handleChange}
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="fechaFin">Fecha de Fin <span className="optional">(opcional)</span></label>
                        <div className="input-icon">
                            <FaRegCalendarAlt />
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
                </div>

                <div className="form-row form-row-single">
                    <div className="form-group">
                        <label htmlFor="entrenador">Personal trainer <span className="optional">(opcional)</span></label>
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
                        <span id="pago-label" className="form-label">Forma de pago <span className="optional">(opcional)</span></span>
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
                        <label htmlFor="rutinaId">Rutina <span className="optional">(opcional)</span></label>
                        <RoutineSelect
                            value={formData.rutinaId}
                            onChange={handleChange}
                            disciplina={formData.disciplina}
                            disabled={loading}
                        />
                    </div>
                </div>

                <div className="form-info">
                    <FaInfoCircle className="form-info-icon" />
                    <div>
                        <p className="form-info-title"><span className="required">*</span> Campos obligatorios</p>
                        <p>La fecha de fin se calculará automáticamente 30 días después de la fecha de inicio si no se especifica.</p>
                    </div>
                </div>

                <div className="form-actions">
                    <button type="submit" className="btn-submit" disabled={loading}>
                        <FaUserPlus />
                        {loading ? 'Agregando...' : 'Agregar Cliente'}
                    </button>
                    <button type="button" className="btn-reset" onClick={handleReset} disabled={loading}>
                        <FaBroom />
                        Limpiar
                    </button>
                    <button type="button" className="btn-cancel" onClick={handleCancel} disabled={loading}>
                        <FaTimes />
                        Cancelar
                    </button>
                </div>
            </form>
        </div>
    )
}

export default AddClient
