import { useEffect, useRef, useState } from 'react'
import logo from '/src/assets/logo.webp'
import { IDLE_TIMEOUT_MS } from '../../config'
import './IdleScreen.css'

// Actividad que despierta la pantalla
const EVENTS = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'wheel', 'scroll']
const FADE_MS = 350

const formatHora = (d) => d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const formatFecha = (d) => {
  const s = d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/**
 * Pantalla de espera: después de un rato sin actividad cubre la app con el logo
 * y el fondo de BM-Fitness. No desmonta nada: al volver, todo sigue como estaba.
 */
const IdleScreen = ({ timeout = IDLE_TIMEOUT_MS }) => {
  const [mounted, setMounted] = useState(false) // en el DOM
  const [visible, setVisible] = useState(false) // opacidad 1 (para el fundido)
  const [now, setNow] = useState(() => new Date())
  const idleTimer = useRef(null)
  const fadeTimer = useRef(null)
  const isIdle = useRef(false)

  useEffect(() => {
    const goIdle = () => {
      isIdle.current = true
      clearTimeout(fadeTimer.current)
      setNow(new Date())
      setMounted(true)
      // Un cuadro después, para que el fundido de entrada se anime
      requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)))
    }

    const onActivity = () => {
      clearTimeout(idleTimer.current)
      idleTimer.current = setTimeout(goIdle, timeout)
      if (isIdle.current) {
        isIdle.current = false
        setVisible(false)
        fadeTimer.current = setTimeout(() => setMounted(false), FADE_MS)
      }
    }

    EVENTS.forEach(e => window.addEventListener(e, onActivity, { passive: true, capture: true }))
    idleTimer.current = setTimeout(goIdle, timeout)

    return () => {
      EVENTS.forEach(e => window.removeEventListener(e, onActivity, { capture: true }))
      clearTimeout(idleTimer.current)
      clearTimeout(fadeTimer.current)
    }
  }, [timeout])

  // Reloj: se actualiza solo mientras la pantalla está a la vista
  useEffect(() => {
    if (!mounted) return
    const id = setInterval(() => setNow(new Date()), 15 * 1000)
    return () => clearInterval(id)
  }, [mounted])

  if (!mounted) return null

  return (
    <div
      className={`idle-screen ${visible ? 'visible' : ''}`}
      role="dialog"
      aria-label="Pantalla de espera. Mové el mouse o tocá la pantalla para continuar."
    >
      <div className="idle-glow" aria-hidden="true" />
      <div className="idle-content">
        <img className="idle-logo" src={logo} alt="" />
        <p className="idle-brand">BM-<span>Fitness</span></p>
        <p className="idle-time">{formatHora(now)}</p>
        <p className="idle-date">{formatFecha(now)}</p>
      </div>
      <p className="idle-hint">Mové el mouse o tocá la pantalla para continuar</p>
    </div>
  )
}

export default IdleScreen
