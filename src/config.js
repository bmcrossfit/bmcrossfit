// Login y roles (admin / cliente).
// Apagado por defecto hasta habilitar Authentication en la consola de Firebase.
// Para activarlo: agregar VITE_AUTH_ENABLED=true al .env y reiniciar `npm run dev`.
export const AUTH_ENABLED = import.meta.env.VITE_AUTH_ENABLED === 'true'
