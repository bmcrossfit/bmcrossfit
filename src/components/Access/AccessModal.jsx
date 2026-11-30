import { useContext, useState } from 'react'
import { createPortal } from 'react-dom'
import { ClientContext } from '../../context/ClientContext'
import { AuthContext } from '../../context/AuthContext'
import { FaKey, FaEnvelope, FaLock, FaCheckCircle, FaExclamationCircle, FaRandom, FaCopy } from 'react-icons/fa'
import '../Login/Login.css'
import './AccessModal.css'

// Contraseña inicial fácil de dictar: sin caracteres que se confundan (0/O, 1/l)
const generarPassword = () => {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789'
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

const AccessModal = ({ client, onClose }) => {
  const { crearAcceso } = useContext(ClientContext)
  const { resetPassword } = useContext(AuthContext)
  const [email, setEmail] = useState(client.email || '')
  const [password, setPassword] = useState(generarPassword)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [created, setCreated] = useState(null) // { email, password }
  const [resetSent, setResetSent] = useState(false)
  const [copied, setCopied] = useState(false)

  const tieneAcceso = Boolean(client.authUid)

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Escribí un email válido.')
    if (password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.')
    setLoading(true)
    const result = await crearAcceso(client.id, email, password)
    setLoading(false)
    if (result.success) setCreated({ email: email.trim().toLowerCase(), password })
    else setError(result.message)
  }

  const handleReset = async () => {
    setLoading(true)
    await resetPassword(client.email)
    setLoading(false)
    setResetSent(true)
  }

  const copiarDatos = async () => {
    const texto = `BM-Fitness\nEmail: ${created.email}\nContraseña: ${created.password}\nIngresá y cambiala desde "Cambiar contraseña".`
    try {
      await navigator.clipboard.writeText(texto)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return createPortal(
    <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="access-title" style={{ maxWidth: 500 }}>
        <div className="modal-header">
          <h2 id="access-title"><FaKey className="modal-title-icon" /> Acceso de {client.nombre}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Cerrar">&times;</button>
        </div>

        {created ? (
          <>
            <p className="login-alert success"><FaCheckCircle /> Acceso creado. Pasale estos datos a {client.nombre}:</p>
            <dl className="access-data">
              <div><dt>Email</dt><dd>{created.email}</dd></div>
              <div><dt>Contraseña</dt><dd>{created.password}</dd></div>
            </dl>
            <p className="access-note">Por seguridad, la contraseña no se vuelve a mostrar. Desde su cuenta puede cambiarla cuando quiera.</p>
            <div className="access-actions">
              <button className="btn-reset" onClick={copiarDatos}><FaCopy /> {copied ? 'Copiado' : 'Copiar datos'}</button>
              <button className="btn-submit" onClick={onClose}>Listo</button>
            </div>
          </>
        ) : tieneAcceso ? (
          <>
            <p className="login-alert success"><FaCheckCircle /> {client.nombre} ya tiene acceso.</p>
            <dl className="access-data">
              <div><dt>Email</dt><dd>{client.email}</dd></div>
            </dl>
            {resetSent ? (
              <p className="login-alert success"><FaCheckCircle /> Se envió un correo a {client.email} para que elija una contraseña nueva.</p>
            ) : (
              <p className="access-note">Si se olvidó la contraseña, podés mandarle un correo para que elija una nueva.</p>
            )}
            <div className="access-actions">
              {!resetSent && (
                <button className="btn-reset" onClick={handleReset} disabled={loading}>
                  <FaEnvelope /> {loading ? 'Enviando…' : 'Enviar correo de cambio'}
                </button>
              )}
              <button className="btn-submit" onClick={onClose}>Cerrar</button>
            </div>
          </>
        ) : (
          <form onSubmit={handleCreate} noValidate>
            <p className="access-note" style={{ marginTop: 0 }}>
              Creá el usuario con el que {client.nombre} va a ver su vencimiento y su rutina.
            </p>
            {error && <p className="login-alert error" role="alert"><FaExclamationCircle /> {error}</p>}

            <label className="login-field">
              <span>Email del cliente</span>
              <div className="login-input">
                <FaEnvelope aria-hidden="true" />
                <input type="email" autoComplete="off" placeholder="cliente@email.com" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
              </div>
            </label>

            <label className="login-field">
              <span>Contraseña inicial</span>
              <div className="login-input">
                <FaLock aria-hidden="true" />
                <input type="text" autoComplete="off" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" className="login-eye" onClick={() => setPassword(generarPassword())} title="Generar otra" aria-label="Generar otra contraseña">
                  <FaRandom />
                </button>
              </div>
            </label>

            <div className="access-actions">
              <button type="button" className="btn-cancel" onClick={onClose}>Cancelar</button>
              <button type="submit" className="btn-submit" disabled={loading}>
                <FaKey /> {loading ? 'Creando…' : 'Crear acceso'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  )
}

export default AccessModal
