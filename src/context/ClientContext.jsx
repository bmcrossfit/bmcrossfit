import { createContext, useState } from "react"
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  Timestamp
} from "firebase/firestore"
import { db, createClientAccount } from "../services/DataBase/database"
import { getEstadoSuscripcion } from "../utils/subscription"

export const ClientContext = createContext()

export const ClientProvider = ({ children }) => {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Obtener todos los clientes
  const getClients = async () => {
    try {
      setLoading(true)
      setError(null)
      const ref = collection(db, "usuarios")
      const snapshot = await getDocs(ref)

      const data = snapshot.docs.map(doc => {
        const docData = doc.data()
        return {
          id: doc.id,
          ...docData,
          // Convertir Timestamps de Firebase a string ISO
          fechaInicio: docData.fechaInicio ?
            docData.fechaInicio.toDate().toISOString().split('T')[0] : '',
          fechaFin: docData.fechaFin ?
            docData.fechaFin.toDate().toISOString().split('T')[0] : ''
        }
      })

      setClients(data)
      return { success: true, data }
    } catch (error) {
      console.error("Error al traer clientes:", error)
      setError("Error al cargar los clientes")
      return { success: false, message: "Error al cargar los clientes" }
    } finally {
      setLoading(false)
    }
  }

  // Agregar nuevo cliente
  const agregarCliente = async (nuevoCliente) => {
    try {
      setLoading(true)
      setError(null)

      // Validar campos obligatorios
      if (!nuevoCliente.nombre || !nuevoCliente.apellido) {
        throw new Error("Nombre y apellido son obligatorios")
      }

      // Si no hay fecha de inicio, usar hoy
      const fechaInicio = nuevoCliente.fechaInicio
        ? new Date(nuevoCliente.fechaInicio)
        : new Date()

      // Si no hay fecha de fin, calcular 30 días después de la fecha de inicio
      let fechaFin = nuevoCliente.fechaFin
        ? new Date(nuevoCliente.fechaFin)
        : new Date(fechaInicio)

      if (!nuevoCliente.fechaFin) {
        fechaFin.setDate(fechaFin.getDate() + 30)
      }

      // Formatear fechas para Firebase
      const clienteFormateado = {
        nombre: nuevoCliente.nombre.trim(),
        apellido: nuevoCliente.apellido.trim(),
        dni: (nuevoCliente.dni || '').trim(),
        disciplina: nuevoCliente.disciplina || '',
        rutinaId: nuevoCliente.rutinaId || '',
        metodoPago: nuevoCliente.metodoPago || '',
        entrenador: nuevoCliente.entrenador || '',
        // Convertir fechas a Timestamp de Firebase
        fechaInicio: Timestamp.fromDate(fechaInicio),
        fechaFin: Timestamp.fromDate(fechaFin),
        // Agregar fecha de creación
        fechaCreacion: Timestamp.now(),
        // Agregar estado activo por defecto
        activo: true
      }

      // Agregar a Firebase
      const docRef = await addDoc(collection(db, "usuarios"), clienteFormateado)

      // Crear cliente con ID para estado local (con fechas como string)
      const clienteConId = {
        id: docRef.id,
        nombre: nuevoCliente.nombre.trim(),
        apellido: nuevoCliente.apellido.trim(),
        dni: (nuevoCliente.dni || '').trim(),
        disciplina: nuevoCliente.disciplina || '',
        rutinaId: nuevoCliente.rutinaId || '',
        metodoPago: nuevoCliente.metodoPago || '',
        entrenador: nuevoCliente.entrenador || '',
        fechaInicio: fechaInicio.toISOString().split('T')[0],
        fechaFin: fechaFin.toISOString().split('T')[0],
        fechaCreacion: new Date().toISOString().split('T')[0],
        activo: true
      }

      // Actualizar estado local
      setClients(prev => [...prev, clienteConId])

      return {
        success: true,
        message: "Cliente agregado exitosamente",
        id: docRef.id,
        cliente: clienteConId
      }
    } catch (error) {
      console.error("Error al agregar cliente:", error)
      setError(error.message || "Error al agregar el cliente")

      return {
        success: false,
        message: error.message || "Error al agregar el cliente"
      }
    } finally {
      setLoading(false)
    }
  }

  // Actualizar cliente existente
  const actualizarCliente = async (id, datosActualizados) => {
    try {
      setLoading(true)
      setError(null)

      // Validar que el ID exista
      if (!id) {
        throw new Error("ID de cliente no válido")
      }

      // Referencia al documento
      const clienteRef = doc(db, "usuarios", id)

      // Preparar datos para Firebase
      const datosParaFirebase = { ...datosActualizados }

      // Convertir fechas a Timestamp si existen
      if (datosParaFirebase.fechaInicio && typeof datosParaFirebase.fechaInicio === 'string') {
        datosParaFirebase.fechaInicio = Timestamp.fromDate(new Date(datosParaFirebase.fechaInicio))
      }

      if (datosParaFirebase.fechaFin && typeof datosParaFirebase.fechaFin === 'string') {
        datosParaFirebase.fechaFin = Timestamp.fromDate(new Date(datosParaFirebase.fechaFin))
      }

      // Agregar fecha de última actualización
      datosParaFirebase.fechaActualizacion = Timestamp.now()

      // Actualizar en Firebase
      await updateDoc(clienteRef, datosParaFirebase)

      // Actualizar estado local
      setClients(prev => prev.map(cliente =>
        cliente.id === id
          ? {
            ...cliente,
            ...datosActualizados,
            id: cliente.id
          }
          : cliente
      ))

      return {
        success: true,
        message: "Cliente actualizado correctamente",
        clienteActualizado: datosActualizados
      }
    } catch (error) {
      console.error("Error al actualizar cliente:", error)
      setError(error.message || "Error al actualizar el cliente")

      return {
        success: false,
        message: error.message || "Error al actualizar el cliente"
      }
    } finally {
      setLoading(false)
    }
  }

  // Eliminar cliente
  const eliminarCliente = async (id) => {
    try {
      setLoading(true)
      setError(null)

      if (!id) {
        throw new Error("ID de cliente no válido")
      }

      const clienteRef = doc(db, "usuarios", id)
      await deleteDoc(clienteRef)

      setClients(prev => prev.filter(cliente => cliente.id !== id))

      return {
        success: true,
        message: "Cliente eliminado correctamente"
      }
    } catch (error) {
      console.error("Error al eliminar cliente:", error)
      setError(error.message || "Error al eliminar el cliente")

      return {
        success: false,
        message: error.message || "Error al eliminar el cliente"
      }
    } finally {
      setLoading(false)
    }
  }

  // Función para buscar cliente por ID
  const getClienteById = (id) => {
    return clients.find(cliente => cliente.id === id)
  }

  // Función para buscar clientes por nombre, apellido o DNI
  const buscarClientes = (termino) => {
    if (!termino) return clients

    const terminoLower = termino.toLowerCase()
    return clients.filter(cliente =>
      cliente.nombre?.toLowerCase().includes(terminoLower) ||
      cliente.apellido?.toLowerCase().includes(terminoLower) ||
      cliente.dni?.includes(termino)
    )
  }

  // Función para extender suscripción (CORREGIDA)
  // metodoPago (opcional): cómo pagó esta renovación ('efectivo' | 'transferencia')
  const extenderSuscripcion = async (id, meses = 1, metodoPago = '') => {
    try {
      setLoading(true)
      setError(null)

      const cliente = getClienteById(id)
      if (!cliente) {
        throw new Error("Cliente no encontrado")
      }

      // Obtener la fecha actual (hoy)
      const hoy = new Date()
      const hoyString = hoy.toISOString().split('T')[0]

      // Calcular nueva fecha de fin: hoy + (meses * 30 días)
      const nuevaFechaFin = new Date(hoy)
      nuevaFechaFin.setDate(hoy.getDate() + (meses * 30))
      const nuevaFechaFinString = nuevaFechaFin.toISOString().split('T')[0]

      // Preparar datos para actualizar
      const datosActualizados = {
        fechaInicio: hoyString,
        fechaFin: nuevaFechaFinString
      }

      // Referencia al documento
      const clienteRef = doc(db, "usuarios", id)

      // Actualizar en Firebase con Timestamps
      await updateDoc(clienteRef, {
        fechaInicio: Timestamp.fromDate(hoy),
        fechaFin: Timestamp.fromDate(nuevaFechaFin),
        // Si no se indica, se conserva la forma de pago anterior
        ...(metodoPago ? { metodoPago } : {}),
        fechaActualizacion: Timestamp.now()
      })

      // Actualizar estado local
      setClients(prev => prev.map(cliente =>
        cliente.id === id
          ? {
            ...cliente,
            fechaInicio: hoyString,
            fechaFin: nuevaFechaFinString,
            ...(metodoPago ? { metodoPago } : {})
          }
          : cliente
      ))

      return {
        success: true,
        message: `Suscripción extendida ${meses} mes(es) correctamente`,
        nuevaFechaInicio: hoyString,
        nuevaFechaFin: nuevaFechaFinString
      }
    } catch (error) {
      console.error("Error al extender suscripción:", error)
      setError(error.message || "Error al extender la suscripción")

      return {
        success: false,
        message: error.message || "Error al extender la suscripción"
      }
    } finally {
      setLoading(false)
    }
  }

  // Función alternativa para extender desde la última fecha
  const extenderDesdeUltimaFecha = async (id, meses = 1) => {
    try {
      setLoading(true)
      setError(null)

      const cliente = getClienteById(id)
      if (!cliente) {
        throw new Error("Cliente no encontrado")
      }

      // Usar la fecha de fin actual o hoy si no existe
      const fechaBase = cliente.fechaFin
        ? new Date(cliente.fechaFin)
        : new Date()

      // Calcular nueva fecha de fin: fecha base + (meses * 30 días)
      const nuevaFechaFin = new Date(fechaBase)
      nuevaFechaFin.setDate(fechaBase.getDate() + (meses * 30))
      const nuevaFechaFinString = nuevaFechaFin.toISOString().split('T')[0]

      // Preparar datos para actualizar (solo fechaFin)
      const datosActualizados = {
        fechaFin: nuevaFechaFinString
      }

      // Referencia al documento
      const clienteRef = doc(db, "usuarios", id)

      // Actualizar en Firebase
      await updateDoc(clienteRef, {
        fechaFin: Timestamp.fromDate(nuevaFechaFin),
        fechaActualizacion: Timestamp.now()
      })

      // Actualizar estado local
      setClients(prev => prev.map(cliente =>
        cliente.id === id
          ? {
            ...cliente,
            fechaFin: nuevaFechaFinString
          }
          : cliente
      ))

      return {
        success: true,
        message: `Suscripción extendida ${meses} mes(es) desde la última fecha`,
        nuevaFechaFin: nuevaFechaFinString
      }
    } catch (error) {
      console.error("Error al extender suscripción:", error)
      setError(error.message || "Error al extender la suscripción")

      return {
        success: false,
        message: error.message || "Error al extender la suscripción"
      }
    } finally {
      setLoading(false)
    }
  }

  // Función simple para checkear estado (sin async)
  // El cálculo del estado (vencido / por vencer) está en utils/subscription.js,
  // compartido con la vista del cliente.

  // Crea la cuenta (email + contraseña) de un cliente y la vincula a su ficha
  const crearAcceso = async (id, email, password) => {
    try {
      setError(null)
      const emailLimpio = email.trim().toLowerCase()
      const authUid = await createClientAccount(emailLimpio, password)
      await updateDoc(doc(db, "usuarios", id), { email: emailLimpio, authUid, fechaActualizacion: Timestamp.now() })
      setClients(prev => prev.map(c => (c.id === id ? { ...c, email: emailLimpio, authUid } : c)))
      return { success: true }
    } catch (error) {
      console.error("Error al crear acceso:", error)
      const mensajes = {
        'auth/email-already-in-use': 'Ese email ya tiene una cuenta. Usá otro email.',
        'auth/invalid-email': 'El email no es válido.',
        'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
        'auth/operation-not-allowed': 'El acceso con email y contraseña no está habilitado en Firebase.',
      }
      return { success: false, message: mensajes[error.code] || 'No se pudo crear el acceso.' }
    }
  }

  return (
    <ClientContext.Provider
      value={{
        // Estado
        clients,
        loading,
        error,

        // Funciones CRUD
        getClients,
        agregarCliente,
        actualizarCliente,
        eliminarCliente,

        // Funciones adicionales
        getClienteById,
        buscarClientes,
        extenderSuscripcion,
        extenderDesdeUltimaFecha,
        getEstadoSuscripcion,
        crearAcceso
      }}
    >
      {children}
    </ClientContext.Provider>
  )
}

export default ClientProvider