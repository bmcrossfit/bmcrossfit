import { useState, useContext, useMemo } from 'react'
import { ClientContext } from '../context/ClientContext'
import Functions from '../components/Functions/Functions'
import Table from '../components/Table/Table'
import Navbar from '../components/Navbar/Navbar'
import StatsCards from '../components/StatsCards/StatsCards'
import { SIN_TRAINER } from '../components/Search/TrainerSelect'
import RoutineManager from '../components/Routines/RoutineManager'
import './MainLayout.css'

const Dashboard = () => {
  const { clients, getEstadoSuscripcion } = useContext(ClientContext)
  const [terminoBusqueda, setTerminoBusqueda] = useState("")
  const [filtroEstado, setFiltroEstado] = useState("todos")
  const [filtroTrainer, setFiltroTrainer] = useState("todos")
  const [showRoutines, setShowRoutines] = useState(false)

  // Lógica de filtrado centralizada
  const clientesFiltrados = useMemo(() => {
    let result = clients

    // 1. Filtrar por estado
    if (filtroEstado !== 'todos') {
      result = result.filter(cliente => {
        const estado = getEstadoSuscripcion(cliente.fechaFin)
        if (filtroEstado === 'activos') return estado === 'normal'
        if (filtroEstado === 'por-vencer') return estado === 'por-vencer'
        if (filtroEstado === 'vencidos') return estado === 'vencido'
        return true
      })
    }

    // 2. Filtrar por personal trainer
    if (filtroTrainer !== 'todos') {
      result = result.filter(cliente =>
        filtroTrainer === SIN_TRAINER ? !cliente.entrenador : cliente.entrenador === filtroTrainer
      )
    }

    // 3. Filtrar por término de búsqueda
    if (terminoBusqueda && terminoBusqueda.length >= 3) {
      const terminoLower = terminoBusqueda.toLowerCase()
      result = result.filter(cliente =>
        cliente.nombre?.toLowerCase().includes(terminoLower) ||
        cliente.apellido?.toLowerCase().includes(terminoLower) ||
        cliente.dni?.includes(terminoBusqueda) ||
        cliente.disciplina?.toLowerCase().includes(terminoLower) ||
        cliente.entrenador?.toLowerCase().includes(terminoLower) ||
        `${cliente.nombre || ''} ${cliente.apellido || ''}`.toLowerCase().includes(terminoLower)
      )
    }

    return result
  }, [clients, terminoBusqueda, filtroEstado, filtroTrainer, getEstadoSuscripcion])

  return (
    <div className="dashboard">
      <Navbar onOpenRoutines={() => setShowRoutines(true)} />

      <main className="content">
        <StatsCards
          onFilterChange={setFiltroEstado}
          selectedFilter={filtroEstado}
        />

        <Functions
          onSearchUpdate={setTerminoBusqueda}
          filtroEstado={filtroEstado}
          onFilterChange={setFiltroEstado}
          filtroTrainer={filtroTrainer}
          onTrainerChange={setFiltroTrainer}
        />

        <Table
          terminoBusqueda={terminoBusqueda}
          estaBuscando={terminoBusqueda.length >= 3 || filtroEstado !== 'todos' || filtroTrainer !== 'todos'}
          clientesFiltrados={clientesFiltrados}
        />
      </main>

      {showRoutines && <RoutineManager onClose={() => setShowRoutines(false)} />}
    </div>
  )
}

export default Dashboard
