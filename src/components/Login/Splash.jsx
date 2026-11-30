import logo from '/src/assets/logo.webp'
import './Login.css'

// Pantalla mientras se verifica la sesión
const Splash = () => (
  <div className="login-page" aria-busy="true" aria-label="Cargando">
    <img className="splash-logo" src={logo} alt="BM-Fitness" />
  </div>
)

export default Splash
