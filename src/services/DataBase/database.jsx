import { initializeApp, getApps } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
export const auth = getAuth(app)

/**
 * Crea la cuenta de un cliente sin cerrar la sesión del admin.
 * createUserWithEmailAndPassword inicia sesión con la cuenta nueva, así que se usa
 * una segunda instancia de Firebase solo para esto y se cierra enseguida.
 * Devuelve el uid de la cuenta creada.
 */
export const createClientAccount = async (email, password) => {
  const secondary = getApps().find(a => a.name === 'alta-clientes') || initializeApp(firebaseConfig, 'alta-clientes')
  const secondaryAuth = getAuth(secondary)
  const cred = await createUserWithEmailAndPassword(secondaryAuth, email, password)
  await signOut(secondaryAuth)
  return cred.user.uid
}
