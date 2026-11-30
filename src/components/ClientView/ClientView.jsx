import { useContext, useEffect, useMemo, useState } from 'react'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '../../services/DataBase/database'
import { AuthContext } from '../../context/AuthContext'
import { DAYS, countExercises } from '../../context/routineConstants'
import { getEstadoSuscripcion, diasRestantes, toDateString, formatearFecha } from '../../utils/subscription'
import RoutineDayView from './RoutineDayView'
import ChangePassword from './ChangePassword'
import logo from '/src/assets/logo.webp'
import { FaSignOutAlt, FaKey, FaRegCalendarAlt, FaDumbbell, FaCheckCircle, FaExclamationTriangle, FaTimesCircle } from 'react-icons/fa'
import '../Navbar/Navbar.css'
import '../Table/Table.css'
import './ClientView.css'

// Día de hoy como clave de la rutina (getDay: 0 = domingo)
const todayKey = () => ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'][new Date().getDay()]

const ESTADOS = {
  normal: { label: 'Activo', Icon: FaCheckCircle },
  'por-vencer': { label: 'Por vencer', Icon: FaExclamationTriangle },
  vencido: { label: 'Vencido', Icon: FaTimesCircle },
}

const ClientView = () => {
  const { clientId, logout } = useContext(AuthContext)
  const [cliente, setCliente] = useState(null)
  // Rutina leída y para qué id se leyó (así no se muestra una rutina vieja al cambiar la asignación)
  const [rutinaLeida, setRutinaLeida] = useState({ forId: null, data: null })
  const [day, setDay] = useState(todayKey)
  const [showPassword, setShowPassword] = useState(false)

  // Ficha del cliente (en vivo: si el admin extiende el plan, se ve al instante)
  useEffect(() => {
    if (!clientId) return
    return onSnapshot(doc(db, 'usuarios', clientId), (snap) => {
      setCliente(snap.exists() ? { id: snap.id, ...snap.data() } : null)
    }, (err) => console.error('Error al leer la ficha:', err))
  }, [clientId])

  // Rutina asignada
  const rutinaId = cliente?.rutinaId
  useEffect(() => {
    if (!rutinaId) return
    return onSnapshot(doc(db, 'rutinas', rutinaId), (snap) => {
      setRutinaLeida({ forId: rutinaId, data: snap.exists() ? { id: snap.id, ...snap.data() } : null })
    }, (err) => {
      console.error('Error al leer la rutina:', err)
      setRutinaLeida({ forId: rutinaId, data: null })
    })
  }, [rutinaId])

  const loadingRutina = Boolean(rutinaId) && rutinaLeida.forId !== rutinaId
  const rutina = rutinaId && !loadingRutina ? rutinaLeida.data : null

  const fechaFin = toDateString(cliente?.fechaFin)
  const fechaInicio = toDateString(cliente?.fechaInicio)
  const estado = getEstadoSuscripcion(fechaFin)
  const dias = diasRestantes(fechaFin)
  const { label: estadoLabel, Icon: EstadoIcon } = ESTADOS[estado]

  const mensajeVencimiento = (() => {
    if (dias === null) return 'Sin fecha de vencimiento cargada'
    if (dias < 0) return `Venció hace ${Math.abs(dias)} ${Math.abs(dias) === 1 ? 'día' : 'días'}`
    if (dias === 0) return 'Vence hoy'
    return `Te ${dias === 1 ? 'queda 1 día' : `quedan ${dias} días`}`
  })()

  const dayCounts = useMemo(
    () => Object.fromEntries(DAYS.map(d => [d.key, countExercises(rutina?.dias?.[d.key])])),
    [rutina]
  )

  return (
    <div className="cv">
      <header className="navbar">
        <div className="navbar-inner cv-navbar">
          <div className="brand">
            <img className="brand-logo" src={logo} alt="BM-Fitness" />
            <span className="brand-text">BM-<span className="brand-accent">Fitness</span></span>
          </div>
          <div className="cv-user">
            <button type="button" className="cv-user-btn" onClick={() => setShowPassword(true)}>
              <FaKey /> <span>Cambiar contraseña</span>
            </button>
            <button type="button" className="cv-user-btn" onClick={logout}>
              <FaSignOutAlt /> <span>Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="cv-main">
        {!cliente ? (
          <div className="cv-loading"><div className="spinner" /></div>
        ) : (
          <>
            <h1 className="cv-hello">Hola, {cliente.nombre}</h1>

            {/* Estado del plan */}
            <section className={`cv-card cv-plan estado-${estado}`}>
              <div className="cv-plan-icon"><EstadoIcon /></div>
              <div className="cv-plan-main">
                <span className={`badge-estado estado-${estado}`}>{estadoLabel}</span>
                <p className="cv-plan-days">{mensajeVencimiento}</p>
                <p className="cv-muted">
                  {fechaFin ? <>Tu plan vence el <strong>{formatearFecha(fechaFin)}</strong></> : 'Consultá en el gimnasio.'}
                  {estado !== 'normal' && fechaFin && ' · Acercate al gimnasio para renovarlo.'}
                </p>
              </div>
              <dl className="cv-plan-meta">
                <div><dt>Disciplina</dt><dd>{cliente.disciplina || '—'}</dd></div>
                <div><dt>Inicio</dt><dd>{formatearFecha(fechaInicio) || '—'}</dd></div>
              </dl>
            </section>

            {/* Rutina */}
            <section className="cv-card">
              <div className="cv-routine-head">
                <h2><FaDumbbell /> {rutina ? rutina.nombre : 'Tu rutina'}</h2>
                {rutina?.disciplina && <span className="cv-tag">{rutina.disciplina}</span>}
              </div>

              {loadingRutina ? (
                <div className="cv-loading"><div className="spinner" /></div>
              ) : !rutina ? (
                <div className="cv-rest">
                  <FaRegCalendarAlt />
                  <p>Todavía no tenés una rutina asignada.</p>
                  <span>Tu profe te la va a cargar pronto.</span>
                </div>
              ) : (
                <>
                  <div className="cv-days" role="tablist" aria-label="Días de la semana">
                    {DAYS.map(d => (
                      <button
                        key={d.key}
                        role="tab"
                        aria-selected={day === d.key}
                        className={`cv-day ${day === d.key ? 'active' : ''} ${dayCounts[d.key] ? 'has' : 'rest'}`}
                        onClick={() => setDay(d.key)}
                      >
                        <span className="cv-day-name">{d.short}</span>
                        <span className="cv-day-count">{dayCounts[d.key] || '–'}</span>
                        {d.key === todayKey() && <span className="cv-today">Hoy</span>}
                      </button>
                    ))}
                  </div>
                  <RoutineDayView dias={rutina.dias} day={day} />
                </>
              )}
            </section>
          </>
        )}
      </main>

      {showPassword && <ChangePassword onClose={() => setShowPassword(false)} />}
    </div>
  )
}

export default ClientView
