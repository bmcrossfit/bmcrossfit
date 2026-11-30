import { createContext, useEffect, useState } from "react"
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from "firebase/auth"
import { collection, doc, getDoc, getDocs, limit, query, where } from "firebase/firestore"
import { auth, db } from "../services/DataBase/database"
import { AUTH_ENABLED } from "../config"

export const AuthContext = createContext()

// role: 'admin' | 'client' | 'unlinked' (cuenta sin ficha) | null (sin sesión)
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState(null)
  const [clientId, setClientId] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    // Con el login apagado no se consulta Firebase Auth
    if (!AUTH_ENABLED) return
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setChecking(true)
      setUser(firebaseUser)
      setClientId(null)

      if (!firebaseUser) {
        setRole(null)
        setChecking(false)
        return
      }

      try {
        // ¿Es admin? Existe admins/{uid}
        const adminDoc = await getDoc(doc(db, "admins", firebaseUser.uid))
        if (adminDoc.exists()) {
          setRole('admin')
          return
        }

        // ¿Es cliente? Su ficha en "usuarios" tiene authUid = uid
        const q = query(collection(db, "usuarios"), where("authUid", "==", firebaseUser.uid), limit(1))
        const snap = await getDocs(q)
        if (!snap.empty) {
          setClientId(snap.docs[0].id)
          setRole('client')
        } else {
          setRole('unlinked')
        }
      } catch (error) {
        console.error("Error al verificar el rol:", error)
        setRole('unlinked')
      } finally {
        setChecking(false)
      }
    })
    return () => unsubscribe()
  }, [])

  const login = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
      return { success: true }
    } catch (error) {
      const mensajes = {
        'auth/invalid-credential': 'Email o contraseña incorrectos.',
        'auth/wrong-password': 'Email o contraseña incorrectos.',
        'auth/user-not-found': 'Email o contraseña incorrectos.',
        'auth/invalid-email': 'El email no es válido.',
        'auth/too-many-requests': 'Demasiados intentos. Esperá unos minutos y probá de nuevo.',
        'auth/user-disabled': 'Esta cuenta está deshabilitada.',
        'auth/network-request-failed': 'Sin conexión. Revisá tu internet.',
      }
      return { success: false, message: mensajes[error.code] || 'No se pudo iniciar sesión.' }
    }
  }

  const logout = () => signOut(auth)

  const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email.trim())
      return { success: true }
    } catch (error) {
      if (error.code === 'auth/invalid-email') return { success: false, message: 'El email no es válido.' }
      // Por seguridad no se revela si el email existe o no
      return { success: true }
    }
  }

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword)
      await reauthenticateWithCredential(auth.currentUser, credential)
      await updatePassword(auth.currentUser, newPassword)
      return { success: true }
    } catch (error) {
      const mensajes = {
        'auth/invalid-credential': 'La contraseña actual no es correcta.',
        'auth/wrong-password': 'La contraseña actual no es correcta.',
        'auth/weak-password': 'La nueva contraseña debe tener al menos 6 caracteres.',
        'auth/too-many-requests': 'Demasiados intentos. Esperá unos minutos.',
      }
      return { success: false, message: mensajes[error.code] || 'No se pudo cambiar la contraseña.' }
    }
  }

  return (
    <AuthContext.Provider value={{ user, role, clientId, checking, login, logout, resetPassword, changePassword }}>
      {children}
    </AuthContext.Provider>
  )
}
