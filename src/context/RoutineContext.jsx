import { createContext, useState, useEffect, useMemo, useCallback } from "react"
import {
    collection,
    addDoc,
    deleteDoc,
    doc,
    setDoc,
    onSnapshot,
    query,
    orderBy
} from "firebase/firestore"
import { db } from "../services/DataBase/database"
import { DAY_KEYS, DISCIPLINES, withUid, withoutUid } from "./routineConstants"

export const RoutineContext = createContext()

const emptyDias = () => Object.fromEntries(DAY_KEYS.map(k => [k, []]))

const normalizeRoutine = (r = {}) => {
    const dias = emptyDias()
    DAY_KEYS.forEach(k => {
        dias[k] = (r.dias?.[k] || []).map(withUid)
    })
    return {
        id: r.id ?? null,
        nombre: r.nombre ?? '',
        disciplina: r.disciplina ?? DISCIPLINES[0],
        dias
    }
}

const snapshotOf = (r) => JSON.stringify({
    nombre: r.nombre.trim(),
    disciplina: r.disciplina,
    dias: DAY_KEYS.map(k => (r.dias[k] || []).map(withoutUid))
})

const activeDaysOf = (r) => DAY_KEYS.filter(k => (r.dias[k] || []).length > 0)

export const RoutineProvider = ({ children }) => {
    const [exercises, setExercises] = useState([])
    const [savedRoutines, setSavedRoutines] = useState([])

    // Rutina en edición y la versión guardada contra la que se compara
    const [currentRoutine, setCurrentRoutine] = useState(() => normalizeRoutine())
    const [baseline, setBaseline] = useState(() => normalizeRoutine())
    // Días marcados como "entrenamiento". Es estado de interfaz: al guardar,
    // un día sin ejercicios se guarda como [] (descanso), igual que antes.
    const [activeDays, setActiveDays] = useState([])

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    // Cargar ejercicios al inicio
    useEffect(() => {
        const q = query(collection(db, "ejercicios"), orderBy("nombre"))
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setExercises(snapshot.docs.map(d => ({ id: d.id, ...d.data() })))
        }, (err) => {
            console.error("Error al escuchar ejercicios:", err)
            setError("Error al cargar ejercicios")
        })
        return () => unsubscribe()
    }, [])

    // Cargar todas las rutinas guardadas
    useEffect(() => {
        const q = query(collection(db, "rutinas"), orderBy("nombre"))
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setSavedRoutines(snapshot.docs.map(d => ({ id: d.id, ...d.data() })))
        }, (err) => {
            console.error("Error al escuchar rutinas:", err)
        })
        return () => unsubscribe()
    }, [])

    const isDirty = useMemo(
        () => snapshotOf(currentRoutine) !== snapshotOf(baseline),
        [currentRoutine, baseline]
    )

    // --- Gestión de Ejercicios (Catálogo) ---
    const addExercise = async (exerciseData) => {
        try {
            setLoading(true)
            const ref = await addDoc(collection(db, "ejercicios"), {
                ...exerciseData,
                fechaCreacion: new Date()
            })
            return { success: true, id: ref.id }
        } catch (error) {
            console.error("Error agregando ejercicio:", error)
            return { success: false, error }
        } finally {
            setLoading(false)
        }
    }

    const deleteExercise = async (id) => {
        try {
            setLoading(true)
            await deleteDoc(doc(db, "ejercicios", id))
            return { success: true }
        } catch (error) {
            console.error("Error eliminando ejercicio:", error)
            return { success: false, error }
        } finally {
            setLoading(false)
        }
    }

    // --- Rutina actual (en memoria) ---
    const updateCurrentRoutineDay = useCallback((day, exercisesList) => {
        setCurrentRoutine(prev => ({
            ...prev,
            dias: { ...prev.dias, [day]: exercisesList.map(withUid) }
        }))
        if (exercisesList.length > 0) {
            setActiveDays(prev => (prev.includes(day) ? prev : [...prev, day]))
        }
    }, [])

    const updateCurrentRoutineMeta = useCallback((field, value) => {
        setCurrentRoutine(prev => ({ ...prev, [field]: value }))
    }, [])

    // Activa/desactiva un día. Desactivar vacía sus ejercicios:
    // devuelve los que tenía para poder deshacer.
    const setDayActive = (day, active) => {
        const removed = active ? [] : (currentRoutine.dias[day] || [])
        setActiveDays(prev => active
            ? (prev.includes(day) ? prev : [...prev, day])
            : prev.filter(d => d !== day))
        if (!active) {
            setCurrentRoutine(prev => ({ ...prev, dias: { ...prev.dias, [day]: [] } }))
        }
        return removed
    }

    const loadRoutineToEdit = useCallback((routineId) => {
        const routineToLoad = savedRoutines.find(r => r.id === routineId)
        if (!routineToLoad) return
        const normalized = normalizeRoutine(routineToLoad)
        setCurrentRoutine(normalized)
        setBaseline(normalized)
        setActiveDays(activeDaysOf(normalized))
    }, [savedRoutines])

    const clearCurrentRoutine = useCallback((disciplina = DISCIPLINES[0]) => {
        const fresh = normalizeRoutine({ disciplina })
        setCurrentRoutine(fresh)
        setBaseline(fresh)
        setActiveDays([])
    }, [])

    // Vuelve a la última versión guardada (o a una rutina vacía si es nueva)
    const discardChanges = useCallback(() => {
        setCurrentRoutine(baseline)
        setActiveDays(activeDaysOf(baseline))
    }, [baseline])

    // --- Persistencia ---
    const saveRoutine = async () => {
        if (!currentRoutine.nombre.trim()) return { success: false, error: "Poné un nombre a la rutina" }

        try {
            setLoading(true)
            const dias = Object.fromEntries(
                DAY_KEYS.map(k => [k, (currentRoutine.dias[k] || []).map(withoutUid)])
            )
            const routineData = {
                nombre: currentRoutine.nombre.trim(),
                disciplina: currentRoutine.disciplina,
                dias,
                ultimaActualizacion: new Date()
            }

            let id = currentRoutine.id
            if (id) {
                // merge: conserva fechaCreacion y cualquier otro campo existente
                await setDoc(doc(db, "rutinas", id), routineData, { merge: true })
            } else {
                const docRef = await addDoc(collection(db, "rutinas"), {
                    ...routineData,
                    fechaCreacion: new Date()
                })
                id = docRef.id
            }

            const saved = { ...currentRoutine, id, nombre: routineData.nombre }
            setCurrentRoutine(saved)
            setBaseline(saved)
            return { success: true, id }
        } catch (error) {
            console.error("Error guardando rutina:", error)
            return { success: false, error: error.message || String(error) }
        } finally {
            setLoading(false)
        }
    }

    const deleteRoutine = async (id) => {
        try {
            setLoading(true)
            await deleteDoc(doc(db, "rutinas", id))
            if (currentRoutine.id === id) {
                clearCurrentRoutine(currentRoutine.disciplina)
            }
            return { success: true }
        } catch (error) {
            console.error("Error eliminando rutina:", error)
            return { success: false, error }
        } finally {
            setLoading(false)
        }
    }

    return (
        <RoutineContext.Provider
            value={{
                exercises,
                savedRoutines,
                currentRoutine,
                activeDays,
                isDirty,
                loading,
                error,
                addExercise,
                deleteExercise,
                updateCurrentRoutineDay,
                updateCurrentRoutineMeta,
                setDayActive,
                loadRoutineToEdit,
                clearCurrentRoutine,
                discardChanges,
                saveRoutine,
                deleteRoutine
            }}
        >
            {children}
        </RoutineContext.Provider>
    )
}
