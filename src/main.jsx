import ReactDOM from "react-dom/client"
import App from "./App"
import { AuthProvider } from "./context/AuthContext"
import IdleScreen from "./components/IdleScreen/IdleScreen"
import "./index.css"

ReactDOM.createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <App />
    {/* Pantalla de espera por inactividad, encima de cualquier vista */}
    <IdleScreen />
  </AuthProvider>
)
