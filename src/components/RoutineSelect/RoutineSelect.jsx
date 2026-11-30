import { useContext, useMemo } from 'react'
import { RoutineContext } from '../../context/RoutineContext'
import { DISCIPLINES } from '../../context/routineConstants'
import { FaClipboardList } from 'react-icons/fa'

// Selector de rutina para la ficha del cliente.
// Muestra primero las rutinas de la disciplina del cliente.
const RoutineSelect = ({ id = 'rutinaId', value, onChange, disciplina, disabled }) => {
  const { savedRoutines } = useContext(RoutineContext)

  const groups = useMemo(() => {
    const order = disciplina && DISCIPLINES.includes(disciplina)
      ? [disciplina, ...DISCIPLINES.filter(d => d !== disciplina)]
      : DISCIPLINES
    const known = order.map(d => ({ label: d, routines: savedRoutines.filter(r => r.disciplina === d) }))
    const others = savedRoutines.filter(r => !DISCIPLINES.includes(r.disciplina))
    if (others.length) known.push({ label: 'Otras', routines: others })
    return known.filter(g => g.routines.length)
  }, [savedRoutines, disciplina])

  // Si la rutina asignada se borró, se avisa en vez de mostrarla vacía
  const missing = value && !savedRoutines.some(r => r.id === value)

  return (
    <div className="input-icon">
      <FaClipboardList />
      <select id={id} name="rutinaId" value={value || ''} onChange={onChange} disabled={disabled}>
        <option value="">Sin rutina asignada</option>
        {missing && <option value={value}>(Rutina eliminada)</option>}
        {groups.map(g => (
          <optgroup key={g.label} label={g.label}>
            {g.routines.map(r => <option key={r.id} value={r.id}>{r.nombre}</option>)}
          </optgroup>
        ))}
      </select>
    </div>
  )
}

export default RoutineSelect
