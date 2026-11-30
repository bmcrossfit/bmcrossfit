import React, { useContext, useMemo } from 'react'
import { ClientContext } from '../../context/ClientContext'
import './StatsCards.css'
import { FaUsers, FaUserCheck, FaCalendarDay, FaUserTimes } from 'react-icons/fa'

const CARDS = [
    { filtro: 'todos', clase: 'total', titulo: 'Total Clientes', clave: 'total', Icono: FaUsers },
    { filtro: 'activos', clase: 'active', titulo: 'Activos', clave: 'activos', Icono: FaUserCheck },
    { filtro: 'por-vencer', clase: 'warning', titulo: 'Por Vencer', clave: 'porVencer', Icono: FaCalendarDay },
    { filtro: 'vencidos', clase: 'expired', titulo: 'Vencidos', clave: 'vencidos', Icono: FaUserTimes },
]

const StatsCards = ({ onFilterChange, selectedFilter }) => {
    const { clients, getEstadoSuscripcion } = useContext(ClientContext)

    const stats = useMemo(() => {
        const initialStats = {
            total: 0,
            activos: 0,
            porVencer: 0,
            vencidos: 0
        }

        return clients.reduce((acc, client) => {
            acc.total++
            const estado = getEstadoSuscripcion(client.fechaFin)

            if (estado === 'normal') acc.activos++
            else if (estado === 'por-vencer') acc.porVencer++
            else if (estado === 'vencido') acc.vencidos++

            return acc
        }, initialStats)
    }, [clients, getEstadoSuscripcion])

    return (
        <div className="stats-container">
            {CARDS.map(({ filtro, clase, titulo, clave, ...card }) => {
                const Icono = card.Icono
                return (
                <button
                    key={filtro}
                    type="button"
                    className={`stat-card ${clase} ${selectedFilter === filtro ? 'selected' : ''}`}
                    onClick={() => onFilterChange(filtro)}
                    aria-pressed={selectedFilter === filtro}
                >
                    <div className="stat-icon">
                        <Icono />
                    </div>
                    <div className="stat-info">
                        <h3>{titulo}</h3>
                        <p className="stat-value">{stats[clave]}</p>
                    </div>
                </button>
                )
            })}
        </div>
    )
}

export default StatsCards
