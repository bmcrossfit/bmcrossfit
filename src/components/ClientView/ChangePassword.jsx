import { useContext, useState } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { FaKey, FaExclamationCircle, FaCheckCircle } from 'react-icons/fa'
import '../Login/Login.css'
import '../Functions/Functions.css'

const ChangePassword = ({ onClose }) => {
  const { changePassword } = useContext(AuthContext)
  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const [repetir, setRepetir] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (nueva.length < 6) return setError('La nueva contraseña debe tener al menos 6 caracteres.')
    if (nueva !== repetir) return setError('Las contraseñas nuevas no coinciden.')
    setLoading(true)
    const result = await changePassword(actual, nueva)
    setLoading(false)
    if (result.success) setDone(true)
    else setError(result.message)
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="cp-title" style={{ maxWidth: 460 }}>
        <div className="modal-header">
          <h2 id="cp-title"><FaKey className="modal-title-icon" /> Cambiar contraseña</h2>
          <button className="modal-close" onClick={onClose} aria-label="Cerrar">&times;</button>
        </div>

        {done ? (
          <>
            <p className="login-alert success"><FaCheckCircle /> Listo, tu contraseña se cambió.</p>
            <button className="login-btn" onClick={onClose}>Cerrar</button>
          </>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            {error && <p className="login-alert error" role="alert"><FaExclamationCircle /> {error}</p>}
            {[
              ['Contraseña actual', actual, setActual, 'current-password'],
              ['Nueva contraseña', nueva, setNueva, 'new-password'],
              ['Repetir nueva contraseña', repetir, setRepetir, 'new-password'],
            ].map(([label, value, set, ac]) => (
              <label key={label} className="login-field">
                <span>{label}</span>
                <div className="login-input">
                  <input type="password" autoComplete={ac} value={value} onChange={(e) => set(e.target.value)} style={{ paddingLeft: 14 }} />
                </div>
              </label>
            ))}
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? 'Guardando…' : 'Cambiar contraseña'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default ChangePassword
