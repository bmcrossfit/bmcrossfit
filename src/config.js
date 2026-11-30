// Login y roles (admin / cliente).
// Apagado por defecto hasta habilitar Authentication en la consola de Firebase.
// Para activarlo: agregar VITE_AUTH_ENABLED=true al .env y reiniciar `npm run dev`.
export const AUTH_ENABLED = import.meta.env.VITE_AUTH_ENABLED === 'true'

// Pantalla de espera: aparece tras este tiempo sin actividad (mouse, teclado, toque, scroll).
// 5 minutos. Para probarla rápido se puede bajar a 20 * 1000 (20 segundos).
export const IDLE_TIMEOUT_MS = 5 * 60 * 1000
