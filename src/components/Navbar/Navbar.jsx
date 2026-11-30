import { useContext } from "react"
import "./Navbar.css"
import logo from "/src/assets/logo.webp"
import { FaUserPlus, FaDumbbell, FaSignOutAlt } from "react-icons/fa"
import { AuthContext } from "../../context/AuthContext"

const Navbar = ({ onOpenRoutines }) => {
  const { user, logout } = useContext(AuthContext)

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand">
          <img className="brand-logo" src={logo} alt="BM-Fitness" />
          <span className="brand-text">
            BM-<span className="brand-accent">Fitness</span>
          </span>
        </div>

        <span className="navbar-divider" aria-hidden="true" />

        <nav className="nav-links">
          <button type="button" className="nav-link active" aria-current="page">
            <FaUserPlus />
            <span>Clientes</span>
          </button>
          <button type="button" className="nav-link" onClick={onOpenRoutines}>
            <FaDumbbell />
            <span>Rutinas</span>
          </button>
        </nav>

        {user && <div className="nav-user">
          <span className="nav-user-email" title={user?.email}>{user?.email}</span>
          <button type="button" className="nav-logout" onClick={logout} title="Cerrar sesión">
            <FaSignOutAlt />
            <span>Salir</span>
          </button>
        </div>}
      </div>
    </header>
  )
}

export default Navbar
