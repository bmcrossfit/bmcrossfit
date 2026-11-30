import { useContext } from "react"
import { AuthContext } from "./context/AuthContext"
import { ClientProvider } from "./context/ClientContext"
import { RoutineProvider } from "./context/RoutineContext"
import MainLayout from "./layouts/MainLayout"
import Login from "./components/Login/Login"
import ClientView from "./components/ClientView/ClientView"
import Splash from "./components/Login/Splash"
import { AUTH_ENABLED } from "./config"

// Panel de administración: los datos de todos los clientes y rutinas
// solo se cargan para el admin
const AdminPanel = () => (
  <ClientProvider>
    <RoutineProvider>
      <MainLayout />
    </RoutineProvider>
  </ClientProvider>
)

function App() {
  const { user, role, checking } = useContext(AuthContext)

  // Login desactivado (ver src/config.js): se entra directo al panel, como antes
  if (!AUTH_ENABLED) return <AdminPanel />

  if (checking) return <Splash />
  if (!user) return <Login />
  if (role === 'admin') return <AdminPanel />

  if (role === 'client') return <ClientView />

  // Cuenta válida pero sin ficha de cliente ni permisos de admin
  return <Login unlinked />
}

export default App
