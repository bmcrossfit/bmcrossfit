import { useContext, useState } from 'react'
import { AuthContext } from '../../context/AuthContext'
import logo from '/src/assets/logo.webp'
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaSignInAlt, FaExclamationCircle, FaCheckCircle, FaArrowLeft } from 'react-icons/fa'
import './Login.css'

const Login = ({ unlinked = false }) => {
  const { login, logout, resetPassword, user } = useContext(AuthContext)
  const [mode, setMode] = useState('login') // login | reset
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Completá el email y la contraseña.')
      return
    }
    setLoading(true)
    const result = await login(email, password)
    setLoading(false)
    if (!result.success) setError(result.message)
  }

  const handleReset = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim()) {
      setError('Escribí tu email.')
      return
    }
    setLoading(true)
    const result = await resetPassword(email)
    setLoading(false)
    if (result.success) {
      setInfo('Si el email está registrado, te llegó un correo para elegir una contraseña nueva. Revisá también la carpeta de spam.')
      setMode('login')
    } else {
      setError(result.message)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <img src={logo} alt="" />
          <span>BM-<em>Fitness</em></span>
        </div>

        {unlinked ? (
          <>
            <h1>Cuenta sin acceso</h1>
            <p className="login-sub">
              Ingresaste como <strong>{user?.email}</strong>, pero esta cuenta no está vinculada a ningún cliente.
              Pedile al gimnasio que revise tu acceso.
            </p>
            <button className="login-btn" onClick={logout}>Cerrar sesión</button>
          </>
        ) : mode === 'login' ? (
          <>
            <h1>Ingresar</h1>
            <p className="login-sub">Accedé a tu cuenta para ver tu plan y tu rutina.</p>

            {info && <p className="login-alert success"><FaCheckCircle /> {info}</p>}
            {error && <p className="login-alert error" role="alert"><FaExclamationCircle /> {error}</p>}

            <form onSubmit={handleLogin} noValidate>
              <label className="login-field">
                <span>Email</span>
                <div className="login-input">
                  <FaEnvelope aria-hidden="true" />
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="tu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoFocus
                  />
                </div>
              </label>

              <label className="login-field">
                <span>Contraseña</span>
                <div className="login-input">
                  <FaLock aria-hidden="true" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="login-eye"
                    onClick={() => setShowPassword(s => !s)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </label>

              <button type="submit" className="login-btn" disabled={loading}>
                <FaSignInAlt /> {loading ? 'Ingresando…' : 'Ingresar'}
              </button>
            </form>

            <button type="button" className="login-link" onClick={() => { setMode('reset'); setError(''); setInfo('') }}>
              Olvidé mi contraseña
            </button>
          </>
        ) : (
          <>
            <h1>Recuperar contraseña</h1>
            <p className="login-sub">Te enviamos un correo para que elijas una contraseña nueva.</p>

            {error && <p className="login-alert error" role="alert"><FaExclamationCircle /> {error}</p>}

            <form onSubmit={handleReset} noValidate>
              <label className="login-field">
                <span>Email</span>
                <div className="login-input">
                  <FaEnvelope aria-hidden="true" />
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="tu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoFocus
                  />
                </div>
              </label>
              <button type="submit" className="login-btn" disabled={loading}>
                {loading ? 'Enviando…' : 'Enviar correo'}
              </button>
            </form>

            <button type="button" className="login-link" onClick={() => { setMode('login'); setError('') }}>
              <FaArrowLeft /> Volver
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default Login
